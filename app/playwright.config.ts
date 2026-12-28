import { defineConfig } from "@playwright/test";

const port = 8788;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
	testDir: "./e2e",
	use: { baseURL },
	webServer: {
		command: `wrangler dev --local --ip 127.0.0.1 --port ${port} --inspector-port 0 --persist-to .wrangler/test-state`,
		env: { WRANGLER_REGISTRY_PATH: ".wrangler/test-registry" },
		url: baseURL,
		reuseExistingServer: false,
	},
});
