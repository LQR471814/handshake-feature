import { expect, test } from "@playwright/test";
import seed from "../src/domain/data.generated.json" with { type: "json" };

// Expected counts are derived from the generated dataset so these flows stay
// correct when JOB_COUNT changes the demo size.
const totalJobs = seed.jobs.length;
const gigWorkJobs = seed.jobs.filter((job) => job.jobType === "Gig work").length;

test("desktop filters update and clear results immediately", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto("/");
	const results = page.getByTestId("job-result");
	await expect(
		results.getByRole("heading", { name: "2027 Intern - Software Engineer" }),
	).toBeVisible();
	const sidebar = page.getByRole("complementary", { name: "Filters" });
	await expect(sidebar).toBeVisible();
	await expect(page.getByRole("button", { name: /Filters/ })).toBeHidden();
	await page.getByLabel("Gig work", { exact: true }).check();
	await expect(page.getByText(`${gigWorkJobs} jobs found`, { exact: true })).toBeVisible();
	const firstResult = results.first();
	const title = await firstResult.getByRole("heading").innerText();
	await firstResult.click();
	await expect(page.getByRole("article").getByRole("heading", { level: 1 })).toHaveText(title);
	await expect(sidebar.getByRole("button", { name: "Apply", exact: true })).toHaveCount(0);
	await expect(sidebar).toBeVisible();
	await sidebar.getByRole("button", { name: "Clear all" }).click();
	await expect(page.getByText(`${totalJobs} jobs found`, { exact: true })).toBeVisible();
});

test("employer filters combine with job filters and follow state persists", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto("/");
	const follow = page
		.getByRole("article")
		.getByRole("button", { name: "Follow Prismvale Systems" });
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
	await expect(page.getByText("1 jobs found", { exact: true })).toBeVisible();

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
	await expect(page.getByText("1 jobs found", { exact: true })).toBeVisible();
	await follow.click();
	await expect(page.getByText("0 jobs found", { exact: true })).toBeVisible();
});

test("mobile drawer reflects live results and keeps selections on close", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");
	const opener = page.getByRole("button", { name: /Filters/ });
	await expect(page.getByRole("complementary", { name: "Handshake sidebar" })).toHaveCSS(
		"width",
		"44px",
	);
	await expect(page.getByRole("article")).toBeHidden();
	await opener.click();
	const drawer = page.getByRole("dialog", { name: "Filters" });
	await page.getByLabel("Gig work", { exact: true }).check();
	await expect(page.getByText(`${gigWorkJobs} jobs found`, { exact: true })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(opener).toBeFocused();
	await opener.click();
	await expect(page.getByLabel("Gig work", { exact: true })).toBeChecked();
	await page.getByPlaceholder("City, state, or ZIP").fill("No Such Place");
	await expect(page.getByText("0 jobs found", { exact: true })).toBeVisible();
	await drawer.getByRole("button", { name: "Close filters" }).click();
	await expect(page.getByText("No jobs match these filters.")).toBeVisible();
});

test("filter drawer animates and backdrop dismissal restores focus", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.setViewportSize({ width: 900, height: 800 });
	await page.goto("/");
	const opener = page.getByRole("button", { name: "Filters", exact: true });
	const drawer = page.locator("#filter-drawer");
	await opener.click();
	await expect(drawer).toHaveCSS("transition-property", "transform, display, overlay");
	await expect(drawer).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
	await page.mouse.click(10, 100);
	await expect(opener).toBeFocused();
	await expect(drawer).toBeHidden();
});

test("reduced motion disables drawer and content animations", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 900, height: 800 });
	await page.goto("/");
	const opener = page.getByRole("button", { name: "Filters", exact: true });
	const drawer = page.getByRole("dialog", { name: "Filters" });
	await opener.click();
	await expect(drawer).toHaveCSS("transition-duration", "0s");
	await expect(drawer).toHaveCSS("transform", "none");
	await expect(drawer.getByRole("heading", { name: "Job location" }).locator("..")).toHaveCSS(
		"animation-name",
		"none",
	);
	await page.keyboard.press("Escape");
	await expect(opener).toBeFocused();
});

test("switching jobs updates the detail panel without remounting or re-animating it", async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto("/");
	const body = page.getByTestId("detail-body");
	const heading = page.getByRole("article").getByRole("heading", { level: 1 });
	await expect(body).toBeVisible();

	// Tag the live detail node so we can detect a remount after switching jobs.
	await body.evaluate((el) => {
		(el as HTMLElement & { __id?: number }).__id = 1;
	});
	const firstTitle = await heading.innerText();

	const results = page.getByTestId("job-result");
	const second = results.nth(1);
	const secondTitle = await second.getByRole("heading").innerText();
	expect(secondTitle).not.toBe(firstTitle);
	await second.click();

	// Content must update in place.
	await expect(heading).toHaveText(secondTitle);
	// A keyed <Show> remounts the subtree, dropping the tag and replaying the
	// reveal animation, which is the flicker. The panel must keep the same node.
	await expect(body).toHaveJSProperty("__id", 1);
});

test("migrates legacy follows and preserves an empty collection after unfollowing", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/");
	await page.evaluate(() => {
		localStorage.setItem(
			"handshake.followed-employers",
			JSON.stringify(["employer-1", "employer-1", null]),
		);
	});
	await page.reload();

	const follow = page
		.getByRole("article")
		.getByRole("button", { name: "Follow Prismvale Systems" });
	await expect(follow).toHaveAttribute("aria-pressed", "true");
	await follow.click();
	await expect(follow).toHaveAttribute("aria-pressed", "false");
	await page.reload();
	await expect(follow).toHaveAttribute("aria-pressed", "false");
});
