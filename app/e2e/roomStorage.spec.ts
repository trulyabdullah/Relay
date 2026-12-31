import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createTestHarness } from "wrangler";
import type { CreateRoomResponse } from "../shared/room";

const host = { hostName: "Laptop", width: 1200, height: 720 };
const lifetimeMs = 3000;
let server: ReturnType<typeof createTestHarness>;

test.beforeAll(async () => {
	server = createTestHarness({
		workers: [{ configPath: "./wrangler.jsonc", vars: { TEST_ROOM_LIFETIME_MS: lifetimeMs } }],
	});
	await server.listen();
});

test.afterAll(async () => {
	await server.close();
});

test("one host wins a simultaneous claim and each room keeps only its own digest", async () => {
	const worker = server.getWorker();
	const rooms: Env["ROOMS"] = (await worker.getEnv()).ROOMS;
	const claim = (code: string) => rooms.get(rooms.idFromName(code)).initializeRoom(code, host);
	const [first, second, other] = await Promise.all([
		claim("ABCDEFGH"), claim("ABCDEFGH"), claim("JKLMNPQR"),
	]);
	expect([first, second].filter(Boolean)).toHaveLength(1);
	const winner = first ?? second;
	if (!winner || !other) throw new Error("Both rooms should have a host");
	expect(winner.hostId).not.toBe(other.hostId);

	for (const room of [winner, other]) {
		const id = rooms.idFromName(room.code).toString();
		const db = await worker.getDurableObjectStorage("ROOMS", { id });
		const rows = await db.exec("SELECT member_id, hex(digest) AS hash FROM credentials");
		const hash = createHash("sha256").update(room.resumeToken).digest("hex").toUpperCase();
		expect(rows).toEqual([{ member_id: room.hostId, hash }]);
	}
});

test("the room survives eviction, then its alarm clears storage and releases the code", async () => {
	const { url } = await server.listen();
	const worker = server.getWorker();
	const response = await server.fetch("/api/rooms", {
		method: "POST",
		headers: { Origin: url.origin, "Content-Type": "application/json" },
		body: JSON.stringify(host),
	});
	expect(response.status).toBe(201);
	const room = await response.json() as CreateRoomResponse;
	const rooms: Env["ROOMS"] = (await worker.getEnv()).ROOMS;
	const id = rooms.idFromName(room.code);
	const target = { id: id.toString() };
	await worker.evictDurableObject("ROOMS", target);
	const claim = () => rooms.get(id).initializeRoom(room.code, host);
	expect(await claim()).toBeNull();

	const db = await worker.getDurableObjectStorage("ROOMS", target);
	const tables = () => db.exec("SELECT name FROM sqlite_schema WHERE name = 'credentials'");
	expect(await tables()).toHaveLength(1);
	await expect.poll(tables, { timeout: lifetimeMs + 5000 }).toHaveLength(0);
	expect(Date.now()).toBeGreaterThanOrEqual(room.expiresAt);
	const replacement = await claim();
	expect(replacement).not.toBeNull();
	expect(replacement?.hostId).not.toBe(room.hostId);
});
