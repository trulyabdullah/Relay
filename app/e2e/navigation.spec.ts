import { expect, test } from "@playwright/test";

const routes = [
	{ link: "Join workspace", path: "/join", heading: "Join workspace" },
	{ link: "Create workspace", path: "/room", heading: "Workspace" },
	{ link: "Try demo", path: "/demo", heading: "Playground" },
];

for (const { link, path, heading } of routes) {
	test(`navigate to ${path}, refresh, and return home`, async ({ page }) => {
		await page.goto("/");
		await page.getByRole("link", { name: link }).click();
		await expect(page).toHaveURL(path);
		const title = page.getByRole("heading", { name: heading, exact: true });
		await expect(title).toBeVisible();
		await page.reload();
		await expect(title).toBeVisible();
		await page.getByRole("link", { name: "Back to home" }).click();
		await expect(page).toHaveURL("/");
		await expect(page.getByRole("heading", { name: "Relay" })).toBeVisible();
	});
}

test("joining keeps typed text separate from the code preview", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/join");
	const input = page.getByRole("textbox", { name: "Room code" });
	const preview = page.getByRole("status", { name: "Room code preview" });
	await expect(preview).toHaveText("Please enter a room code.");
	await input.fill("abcd-ef gh");
	await expect(input).toHaveValue("abcd-ef gh");
	await expect(preview).toHaveText("ABCDEFGH");
	await input.fill(" -- ");
	await expect(preview).toHaveText("Please enter a room code.");
});

test("unknown paths offer a way home", async ({ page }) => {
	await page.goto("/missing");
	await expect(page.getByRole("heading", { name: /page not found/i })).toBeVisible();
	await page.getByRole("link", { name: "Back to home" }).click();
	await expect(page).toHaveURL("/");
});
