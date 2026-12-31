import { expect, test, type APIResponse } from "@playwright/test";
import { ROOM_LIFETIME_MS } from "../shared/limits";
import { PROTOCOL_VERSION } from "../shared/protocol";

function checkJson(response: APIResponse, expectedStatus: number) {
	expect(response.status()).toBe(expectedStatus);
	expect(response.headers()["content-type"]).toMatch(/^application\/json\b/i);
	expect(response.headers()["cache-control"]).toContain("no-store");
}

test("health returns only the public protocol version and success flag", async ({ request }) => {
	const response = await request.get("/api/health");
	checkJson(response, 200);
	expect(await response.json()).toEqual({ ok: true, protocol: PROTOCOL_VERSION });
});

test("direct browser navigation to the API still returns JSON", async ({ page }) => {
	const response = await page.goto("/api/health?check=1");
	expect(response?.status()).toBe(200);
	expect(response?.headers()["content-type"]).toMatch(/^application\/json\b/i);
	expect(await response?.json()).toEqual({ ok: true, protocol: PROTOCOL_VERSION });
});

test("an unknown API path returns a JSON error", async ({ request }) => {
	const response = await request.get("/api/health/unknown");
	checkJson(response, 404);
	expect(await response.json()).toEqual({ error: "Not found" });
});

test("health rejects POST and advertises the allowed method", async ({ request }) => {
	const response = await request.post("/api/health");
	checkJson(response, 405);
	expect(response.headers()["allow"]).toBe("GET");
	expect(await response.json()).toEqual({ error: "Method not allowed" });
});

test("a deep link loads React with the static security headers", async ({ page }) => {
	const response = await page.goto("/demo");
	expect(response?.status()).toBe(200);
	const headers = response?.headers();
	expect(headers?.["referrer-policy"]).toBe("no-referrer");
	expect(headers?.["x-content-type-options"]).toBe("nosniff");
	expect(headers?.["content-security-policy"]).toContain("frame-ancestors 'none'");
	await expect(page.getByRole("heading", { name: "Playground" })).toBeVisible();
});

const host = { hostName: "My laptop", width: 1280, height: 720 };

test("a same-origin POST creates a room and returns only the host credentials and expiry", async ({ request, baseURL }) => {
	const before = Date.now();
	const response = await request.post("/api/rooms", {
		headers: { Origin: baseURL! },
		data: host,
	});
	checkJson(response, 201);
	const room = await response.json();
	expect(Object.keys(room).sort()).toEqual(["code", "expiresAt", "hostId", "resumeToken"]);
	expect(room.code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
	expect(room.hostId).toMatch(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);
	expect(/^[a-f0-9]{64}$/.test(room.resumeToken)).toBe(true);
	expect(room.expiresAt).toBeGreaterThanOrEqual(before + ROOM_LIFETIME_MS);
	expect(room.expiresAt).toBeLessThanOrEqual(Date.now() + ROOM_LIFETIME_MS);
});

test("room creation requires POST and an exact Origin", async ({ request }) => {
	const response = await request.get("/api/rooms");
	checkJson(response, 405);
	expect(response.headers()["allow"]).toBe("POST");
	for (const headers of [undefined, { Origin: "https://example.org" }, { Origin: "null" }]) {
		checkJson(await request.post("/api/rooms", { headers, data: host }), 403);
	}
});

test("room creation rejects malformed, oversized and non-JSON requests", async ({ request, baseURL }) => {
	const headers = { Origin: baseURL!, "Content-Type": "application/json; charset=utf-8" };
	checkJson(await request.post("/api/rooms", { headers, data: "{" }), 400);
	checkJson(await request.post("/api/rooms", { headers, data: " ".repeat(32 * 1024 + 1) }), 413);
	checkJson(await request.post("/api/rooms", {
		headers: { Origin: baseURL!, "Content-Type": "text/plain" },
		data: JSON.stringify(host),
	}), 415);
});

test("invalid names, dimensions and forged host fields cannot create a room", async ({ request, baseURL }) => {
	for (const invalid of [
		{ hostName: "  " }, { hostName: "x".repeat(33) }, { width: 0 },
		{ height: -1 }, { width: "100" }, { height: 1e20 },
		{ role: "host" }, { hostId: "pretend" }, { code: "ABCDEFGH" },
	]) {
		const response = await request.post("/api/rooms", {
			headers: { Origin: baseURL! },
			data: { ...host, ...invalid },
		});
		checkJson(response, 400);
	}
});
