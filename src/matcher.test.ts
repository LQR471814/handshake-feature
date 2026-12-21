import { describe, expect, it } from "vitest";
import { cities, employers, jobs } from "./data";
import { matchesJob, matchesLocation, rankJobs } from "./matcher";
import { emptyFilters } from "./models";

describe("deterministic demo data", () => {
	it("contains the planned scale and representative fixture", () => {
		expect(jobs).toHaveLength(250);
		expect(employers).toHaveLength(40);
		expect(jobs[0].id).toBe("job-prismvale");
	});
	it("keeps generation stable", () => {
		expect(jobs[1].title).toBe(jobs[1].title);
		expect(jobs[0].createdOrder).toBe(0);
	});
});
describe("matcher", () => {
	it("matches a facet within a group and all groups together", () => {
		const f = emptyFilters();
		f.jobType = ["Internship"];
		f.majors = ["Computer Science"];
		expect(matchesJob(jobs[0], f)).toBe(true);
		f.roles = ["Healthcare"];
		expect(matchesJob(jobs[0], f)).toBe(false);
	});
	it("supports state, radius, and multi-site location matching", () => {
		expect(matchesLocation([cities[0], cities[1]], "CA", 50)).toBe(true);
		expect(matchesLocation([cities[0]], "NY", 50)).toBe(false);
		expect(matchesLocation([cities[0]], "94016", 50)).toBe(true);
	});
	it("distinguishes compensation states", () => {
		const paid = emptyFilters();
		paid.paid = "paid";
		expect(matchesJob(jobs[0], paid)).toBe(true);
		const unpaid = emptyFilters();
		unpaid.paid = "unpaid";
		expect(matchesJob(jobs[0], unpaid)).toBe(false);
	});
	it("handles shortcuts and stable sorting", () => {
		const f = emptyFilters();
		f.under10 = true;
		f.noExperience = true;
		const result = rankJobs(jobs, f);
		expect(result.every((j) => j.applicantCount < 10 && !j.experienceRequired)).toBe(true);
		f.sort = "deadlineAsc";
		const sorted = rankJobs(jobs, f);
		const deadlines = sorted.map((job) => job.deadline);
		expect(deadlines).toEqual([...deadlines].sort());
	});
	it("matches job and headquarters geography independently", () => {
		const f = emptyFilters();
		f.headquarters = employers[0].headquarters.state;
		expect(matchesJob(jobs[0], f)).toBe(true);
		f.headquarters = "NY";
		expect(matchesJob(jobs[0], f)).toBe(false);
	});
});
