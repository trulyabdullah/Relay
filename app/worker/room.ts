import { DurableObject } from "cloudflare:workers";
import { ROOM_LIFETIME_MS } from "../shared/limits";
import type { CreateRoomInput, CreateRoomResponse, RoomState } from "../shared/room";

// Only the local test harness supplies a shorter lifetime.
type RoomEnv = Env & { TEST_ROOM_LIFETIME_MS?: number };

async function createResumeCredential() {
	const bytes = crypto.getRandomValues(new Uint8Array(32));
	const resumeToken = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(resumeToken));
	return { resumeToken, digest };
}

export class RelayRoom extends DurableObject<RoomEnv> {
	async initializeRoom(code: string, host: CreateRoomInput): Promise<CreateRoomResponse | null> {
		const { resumeToken, digest } = await createResumeCredential();
		const hostId = crypto.randomUUID();
		const createdAt = Date.now();
		const expiresAt = createdAt + (this.env.TEST_ROOM_LIFETIME_MS ?? ROOM_LIFETIME_MS);
		const room: RoomState = {
			schemaVersion: 1,
			code,
			hostId,
			hostName: host.hostName,
			width: host.width,
			height: host.height,
			createdAt,
			expiresAt,
			locked: false,
		};

		const storage = this.ctx.storage;
		// Check and claim together, after all asynchronous work has finished.
		const created = storage.transactionSync(() => {
			if (storage.kv.get("room") !== undefined) return false;

			storage.kv.put("room", room);
			storage.sql.exec(
				"CREATE TABLE IF NOT EXISTS credentials (member_id TEXT PRIMARY KEY, digest BLOB NOT NULL)",
			);
			storage.sql.exec("INSERT INTO credentials VALUES (?, ?)", hostId, digest);
			return true;
		});

		if (!created) return null;
		await storage.setAlarm(expiresAt);
		return { code, hostId, resumeToken, expiresAt };
	}

	async alarm() {
		const storage = this.ctx.storage;
		const room = storage.kv.get<RoomState>("room");
		// A late retry from an old room must not erase a newer one.
		if (room && room.expiresAt > Date.now()) {
			await storage.setAlarm(room.expiresAt);
			return;
		}
		await storage.deleteAll();
	}
}
