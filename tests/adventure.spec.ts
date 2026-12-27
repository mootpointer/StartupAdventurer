import { readFileSync } from "node:fs";
import { expect, Page, test } from "@playwright/test";

const signIn = async (page: Page) => {
	await page.goto("/");
	await page.getByLabel(/Passcode/).fill("open sesame é");
	await page.getByRole("button", { name: "Enter" }).click();
	await expect(page.getByRole("heading", { name: "Test Team" })).toBeVisible();
};

test("a wrong passcode is turned away", async ({ page }) => {
	await page.goto("/");
	await page.getByLabel(/Passcode/).fill("wrong");
	await page.getByRole("button", { name: "Enter" }).click();
	await expect(page.getByRole("alert")).toHaveText("That passcode isn't right.");
});

test("someone joins the party, is celebrated, and changes their character", async ({ page, browser }) => {
	const name = `Ada ${Date.now()}`;
	const next = page.locator(".next-button");
	const button = (label: string) => page.getByRole("button", { name: label, exact: true });
	await signIn(page);

	await page.getByRole("link", { name: "Join the party" }).click();
	await page.locator("#idle-quide").click();
	await button("Start adventure").click();
	await expect(next).toBeDisabled();
	await page.getByLabel("Your name").fill(name);
	await next.click();

	// Put a t-shirt on and take it off again, which used to leave an empty item behind.
	await page.getByRole("tab", { name: "Top style" }).click();
	const tshirt = page.locator("#top-panel button").nth(1);
	await tshirt.click();
	await tshirt.click();
	await page.getByRole("tab", { name: "Accessories" }).click();
	await page.getByRole("option").nth(2).click();
	await next.click();

	await button("Grit").click();
	await page.getByLabel("How Grit shows up for you").fill("I finish things");
	await page.getByRole("button", { name: /^Themes/ }).click();
	await button("Woo").click();
	await button("Empathy").click();
	await button("Move Empathy up").click();
	await page.getByRole("button", { name: /^RPG skills/ }).click();
	await button("Speed").click();
	for (let i = 0; i < 3; i++) await button("More points for Speed").click();
	await expect(button("More points for Speed")).toBeDisabled();
	await page.getByLabel("Show on my card").selectOption("Themes");
	await next.click();

	await button("Big Migration").click();
	await page.getByLabel("Your part in Big Migration").fill("Moved the data");
	await page.getByLabel("Another quest").fill("Analytical Engine");
	await button("Add").click();
	await next.click();

	await expect(page.getByRole("status")).toHaveText("You have joined the party");
	const download = page.waitForEvent("download");
	await button("Download sticker").click();
	const png = readFileSync(await (await download).path());
	expect(png.subarray(1, 4).toString()).toBe("PNG");
	expect(png.subarray(37, 41).toString()).toBe("pHYs");
	// At its recorded resolution, the sticker prints about 80mm tall.
	const heightMm = (png.readUInt32BE(20) / png.readUInt32BE(41)) * 1000;
	expect(heightMm).toBeGreaterThan(70);
	expect(heightMm).toBeLessThan(90);

	await button("Meet the party").click();
	await button("Analytical Engine").first().click();
	const card = page.getByRole("link", { name: new RegExp(name) });
	await expect(card).toContainText("Empathy, Woo");
	await button("Relaunch").waitFor({ state: "detached" });
	await card.click();
	await expect(page.getByText("I finish things")).toBeVisible();
	await expect(page.getByText("Moved the data")).toBeVisible();

	// A teammate on another computer can celebrate, but not edit.
	const teammate = await (await browser.newContext()).newPage();
	await signIn(teammate);
	await teammate.goto(page.url());
	await teammate.getByLabel(/A strength you've seen/).selectOption("Grit");
	await teammate.getByLabel("Tell the story").fill("Never gave up on us.");
	await teammate.getByLabel("Your name").fill("Charles");
	await teammate.getByRole("button", { name: "Send shout-out" }).click();
	await expect(teammate.getByText("Never gave up on us.")).toBeVisible();
	await expect(teammate.getByText("seen by 1")).toHaveCount(1);
	await expect(teammate.getByRole("link", { name: "Edit" })).toHaveCount(0);

	// Editing starts from what was saved, and keeps the shout-outs.
	const url = page.url();
	await page.getByRole("link", { name: "Edit" }).click();
	await expect(page.getByLabel("Your name")).toHaveValue(name);
	await page.getByLabel("Your role").fill("Mathematician");
	await next.click();
	await page.getByRole("tab", { name: "Accessories" }).click();
	await next.click();
	await expect(page.getByLabel("How Grit shows up for you")).toHaveValue("I finish things");
	await next.click();
	await expect(page.getByLabel("Your part in Big Migration")).toHaveValue("Moved the data");
	await next.click();
	await expect(page.getByRole("status")).toHaveText("You have joined the party");
	await page.goto(url);
	await expect(page.getByText("Mathematician")).toBeVisible();
	await expect(page.getByText("Never gave up on us.")).toBeVisible();

	await page.getByRole("link", { name: "Print a sheet" }).click();
	await expect(page.getByRole("img", { name })).toHaveCount(6);
});
