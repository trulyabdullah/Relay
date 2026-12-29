import { expect, test, type APIResponse } from "@playwright/test";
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
