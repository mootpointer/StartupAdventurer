import { defineConfig } from "@playwright/test";

const PORT = 8123;

// Needs a built site (npm run build) and an empty Postgres database in TEST_DATABASE_URL.
export default defineConfig({
	testDir: "./tests",
	timeout: 60_000,
	reporter: "list",
	use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
	webServer: {
		command: `uv run uvicorn app.main:app --port ${PORT}`,
		cwd: "./server",
		url: `http://localhost:${PORT}/api/session`,
		env: {
			DATABASE_URL: process.env.TEST_DATABASE_URL || "",
			TEAM_CONFIG: `${process.cwd()}/tests/team.json`,
			TEAM_PASSCODE: "open sesame é",
		},
	},
});
