import { z } from "zod";
import { MAX_CONTROL_BYTES, MAX_NAME_LENGTH, MAX_VIEWPORT_SIZE } from "../shared/limits";
import { PROTOCOL_VERSION } from "../shared/protocol";
import type { CreateRoomInput } from "../shared/room";
import { generateRoomCode } from "../shared/roomCode";
export { RelayRoom } from "./room";

const apiHeaders = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const MAX_CODE_ATTEMPTS = 3;
const viewportDimension = z.number().min(1).max(MAX_VIEWPORT_SIZE);
const createRoomSchema = z.strictObject({
	hostName: z.string().trim().min(1).max(MAX_NAME_LENGTH).regex(/^\P{Cc}+$/u),
	width: viewportDimension,
	height: viewportDimension,
}) satisfies z.ZodType<CreateRoomInput>;

function apiError(status: number, error: string, headers: Record<string, string> = {}) {
	return Response.json({ error }, { status, headers: { ...apiHeaders, ...headers } });
}

function hasAllowedOrigin(request: Request, url: URL) {
	const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
	return (url.protocol === "https:" || isLoopback) && request.headers.get("Origin") === url.origin;
}

// Count actual bytes, including requests that omit Content-Length.
async function readLimitedBody(request: Request): Promise<string | null> {
	if (!request.body) return "";
	const reader = request.body.getReader();
	const decoder = new TextDecoder("utf-8", { fatal: true });
	let size = 0;
	let text = "";
	while (true) {
		const { done, value } = await reader.read();
		if (done) return text + decoder.decode();
		size += value.byteLength;
		if (size > MAX_CONTROL_BYTES) {
			await reader.cancel();
			return null;
		}
		text += decoder.decode(value, { stream: true });
	}
}

async function createRoom(request: Request, env: Env): Promise<Response> {
	const key = request.headers.get("CF-Connecting-IP") ?? "unknown";
	const { success } = await env.ROOM_ATTEMPTS.limit({ key });
	if (!success) return apiError(429, "Too many attempts", { "Retry-After": "60" });

	const mediaType = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
	if (mediaType !== "application/json") return apiError(415, "Expected application/json");

	let input: unknown;
	try {
		const body = await readLimitedBody(request);
		if (body === null) return apiError(413, "Request too large");
		input = JSON.parse(body);
	} catch {
		return apiError(400, "Invalid JSON");
	}
	const parsedHost = createRoomSchema.safeParse(input);
	if (!parsedHost.success) return apiError(400, "Invalid host details");

	for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
		const code = generateRoomCode();
		const roomId = env.ROOMS.idFromName(code);
		const roomStub = env.ROOMS.get(roomId);
		const room = await roomStub.initializeRoom(code, parsedHost.data);
		if (room !== null) {
			return Response.json(room, { status: 201, headers: apiHeaders });
		}
	}
	return apiError(503, "No code available. Try again.");
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === "/api/health") {
			if (request.method !== "GET") return apiError(405, "Method not allowed", { Allow: "GET" });
			return Response.json({ ok: true, protocol: PROTOCOL_VERSION }, { headers: apiHeaders });
		}

		if (url.pathname === "/api/rooms") {
			if (request.method !== "POST") return apiError(405, "Method not allowed", { Allow: "POST" });
			if (!hasAllowedOrigin(request, url)) return apiError(403, "Forbidden origin");
			try {
				return await createRoom(request, env);
			} catch {
				return apiError(503, "Room creation unavailable. Try again.");
			}
		}

		return apiError(404, "Not found");
	},
};
