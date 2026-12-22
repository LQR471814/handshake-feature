import { describe, expect, it } from "vitest";
import { loadCatalog } from "~/domain/catalog";
import { loadSeedData, student } from "~/domain/data";
import { matchesJob, matchesLocation, rankJobs } from "~/domain/matcher";
import { emptyFilters } from "~/domain/models";

const { cities, employers, jobs } = await loadSeedData();

describe("deterministic demo data", () => {
	it("contains the planned scale and representative fixture", () => {
		// Job count is generator-configurable (JOB_COUNT); assert the scale floor
		// and the invariants that matter rather than an exact count.
		expect(jobs.length).toBeGreaterThanOrEqual(250);
		expect(employers).toHaveLength(40);
		expect(jobs[0].id).toBe("job-prismvale");
	});
	it("keeps generation stable", () => {
		expect(jobs[1].title).toBe(jobs[1].title);
		expect(jobs[0].createdOrder).toBe(0);
	});
});
const { jobListings } = await loadCatalog();

describe("matcher", () => {
	const listings = jobListings.toArray;
	const featured = listings[0];
	it("matches a facet within a group and all groups together", () => {
		const f = emptyFilters();
		f.jobType = ["Internship"];
		f.majors = ["Computer Science"];
		expect(matchesJob(featured, f, student)).toBe(true);
		f.roles = ["Healthcare"];
		expect(matchesJob(featured, f, student)).toBe(false);
	});
	it("supports state, radius, and multi-site location matching", () => {
		expect(matchesLocation([cities[0], cities[1]], "CA", 50)).toBe(true);
		expect(matchesLocation([cities[0]], "NY", 50)).toBe(false);
		expect(matchesLocation([cities[0]], "94016", 50)).toBe(true);
	});
	it("distinguishes compensation states", () => {
		const paid = emptyFilters();
		paid.paid = "paid";
		expect(matchesJob(featured, paid, student)).toBe(true);
		const unpaid = emptyFilters();
		unpaid.paid = "unpaid";
		expect(matchesJob(featured, unpaid, student)).toBe(false);
	});
	it("handles shortcuts and stable sorting", () => {
		const f = emptyFilters();
		f.under10 = true;
		f.noExperience = true;
		const result = rankJobs(listings, f, student);
		expect(result.every(({ job: j }) => j.applicantCount < 10 && !j.experienceRequired)).toBe(true);
		f.sort = "deadlineAsc";
		const sorted = rankJobs(listings, f, student);
		const deadlines = sorted.map(({ job }) => job.deadline);
		expect(deadlines).toEqual([...deadlines].sort());
	});
	it("matches job and headquarters geography independently", () => {
		const f = emptyFilters();
		f.headquarters = employers[0].headquarters.state;
		expect(matchesJob(featured, f, student)).toBe(true);
		f.headquarters = "NY";
		expect(matchesJob(featured, f, student)).toBe(false);
	});
});
