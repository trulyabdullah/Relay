import { expect, test, vi } from "vitest";
import { generateRoomCode } from "../shared/roomCode";
import worker from "../worker/index";

// Vitest exercises the router. The storage tests use the real Worker runtime.
vi.mock("../worker/room", () => ({ RelayRoom: class {} }));
vi.mock("../shared/roomCode", () => ({ generateRoomCode: vi.fn() }));

const host = { hostName: "Laptop", width: 1200, height: 720 };

function setup() {
	const initializeRoom = vi.fn().mockResolvedValue(null);
	const idFromName = vi.fn((code: string) => "id-" + code);
	const get = vi.fn(() => ({ initializeRoom }));
	const limit = vi.fn().mockResolvedValue({ success: true });
	const env = { ROOMS: { idFromName, get }, ROOM_ATTEMPTS: { limit } } as unknown as Env;
	const origin = "https://relay.example";
	const request = new Request(origin + "/api/rooms", {
		method: "POST",
		headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.1" },
		body: JSON.stringify({ ...host, hostName: "  Laptop  " }),
	});
	vi.mocked(generateRoomCode).mockReset().mockReturnValue("ABCDEFGH");
	return { initializeRoom, get, limit, send: () => worker.fetch(request, env) };
}

test("a collision retries with a new code and a trimmed host name", async () => {
	const { initializeRoom, get, send } = setup();
	vi.mocked(generateRoomCode).mockReturnValueOnce("ZZZZZZZZ");
	initializeRoom.mockResolvedValueOnce(null).mockResolvedValueOnce({ code: "ABCDEFGH" });
	const response = await send();
	expect(response.status).toBe(201);
	expect(get.mock.calls).toEqual([["id-ZZZZZZZZ"], ["id-ABCDEFGH"]]);
	expect(initializeRoom).toHaveBeenLastCalledWith("ABCDEFGH", host);
});

test("repeated collisions stop after three attempts", async () => {
	const { initializeRoom, send } = setup();
	expect((await send()).status).toBe(503);
	expect(initializeRoom).toHaveBeenCalledTimes(3);
});

test("a storage error is neither exposed nor retried as a collision", async () => {
	const { initializeRoom, send } = setup();
	initializeRoom.mockRejectedValueOnce(new Error("private details"));
	const response = await send();
	expect(response.status).toBe(503);
	expect(await response.text()).not.toContain("private details");
	expect(initializeRoom).toHaveBeenCalledOnce();
});

test("rate-limited requests get a retry hint before a room is contacted", async () => {
	const { get, limit, send } = setup();
	limit.mockResolvedValueOnce({ success: false });
	const response = await send();
	expect(response.status).toBe(429);
	expect(response.headers.get("Retry-After")).toBe("60");
	expect(get).not.toHaveBeenCalled();
});
