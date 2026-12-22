import { expect, test } from "@playwright/test";

test("desktop filters update and clear results immediately", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto("/");
	await expect(
		page.locator(".job h3", { hasText: "2027 Intern - Software Engineer" }),
	).toBeVisible();
	const sidebar = page.getByRole("complementary", { name: "Filters" });
	await expect(sidebar).toBeVisible();
	await expect(page.getByRole("button", { name: /Filters/ })).toBeHidden();
	await page.getByLabel("Gig work", { exact: true }).check();
	await expect(page.locator(".list-head")).toContainText("25 jobs found");
	const firstResult = page.locator(".job").first();
	const title = await firstResult.locator("h3").innerText();
	await firstResult.click();
	await expect(page.locator(".detail h1")).toHaveText(title);
	await expect(sidebar.getByRole("button", { name: "Apply", exact: true })).toHaveCount(0);
	await expect(sidebar).toBeVisible();
	await sidebar.getByRole("button", { name: "Clear all" }).click();
	await expect(page.locator(".list-head")).toContainText("250 jobs found");
});

test("employer filters combine with job filters and follow state persists", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto("/");
	const follow = page.locator(".detail").getByRole("button", { name: "Follow Prismvale Systems" });
	await follow.click();
	await page.reload();
	await expect(follow).toHaveAttribute("aria-pressed", "true");

	const sidebar = page.getByRole("complementary", { name: "Filters" });
	await sidebar.getByRole("tab", { name: "Employers" }).click();
	await sidebar.getByLabel("Followed employers only").check();
	await sidebar.getByLabel("Headquarters location").selectOption({ label: "Briarport, CA" });
	await sidebar.getByLabel("1-10", { exact: true }).check();
	await sidebar.getByLabel("Internet & Software").check();
	await sidebar.getByRole("tab", { name: "Jobs" }).click();
	await sidebar.getByLabel("Internship", { exact: true }).check();
	await page.getByPlaceholder("Describe a job you want").fill("2027 Intern - Software Engineer");
	await expect(page.locator(".list-head")).toContainText("1 jobs found");

	await page.setViewportSize({ width: 1279, height: 900 });
	await expect(sidebar).toBeHidden();
	await expect(page.getByRole("dialog", { name: "Filters" })).toBeHidden();
	await page.getByRole("button", { name: /Filters/ }).click();
	const drawer = page.getByRole("dialog", { name: "Filters" });
	await drawer.getByRole("tab", { name: "Employers" }).click();
	await expect(drawer.getByLabel("Followed employers only")).toBeChecked();
	await expect(drawer.getByLabel("Headquarters location")).toHaveValue("94016");
	await drawer.getByRole("button", { name: "Close filters" }).click();
	await expect(drawer).toBeHidden();
	await expect(page.locator(".list-head")).toContainText("1 jobs found");
	await follow.click();
	await expect(page.locator(".list-head")).toContainText("0 jobs found");
});

test("mobile drawer reflects live results and keeps selections on close", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");
	const opener = page.getByRole("button", { name: /Filters/ });
	await opener.click();
	const drawer = page.getByRole("dialog", { name: "Filters" });
	await page.getByLabel("Gig work", { exact: true }).check();
	await expect(page.locator(".list-head")).toContainText("25 jobs found");
	await page.keyboard.press("Escape");
	await expect(opener).toBeFocused();
	await opener.click();
	await expect(page.getByLabel("Gig work", { exact: true })).toBeChecked();
	await page.getByPlaceholder("City, state, or ZIP").fill("No Such Place");
	await expect(page.locator(".list-head")).toContainText("0 jobs found");
	await drawer.getByRole("button", { name: "Close filters" }).click();
	await expect(page.getByText("No jobs match these filters.")).toBeVisible();
});

test("migrates legacy follows and preserves an empty collection after unfollowing", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/");
	await page.evaluate(() => {
		localStorage.setItem(
			"pathlume.followed-employers",
			JSON.stringify(["employer-1", "employer-1", null]),
		);
	});
	await page.reload();

	const follow = page.locator(".detail").getByRole("button", { name: "Follow Prismvale Systems" });
	await expect(follow).toHaveAttribute("aria-pressed", "true");
	await follow.click();
	await expect(follow).toHaveAttribute("aria-pressed", "false");
	await page.reload();
	await expect(follow).toHaveAttribute("aria-pressed", "false");
});
