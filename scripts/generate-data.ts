// Build-time generator for the demo dataset. Run with `npm run generate:data`.
//
// Faker is a ~416 KB generator that we only use to seed fixed demo data with a
// constant seed. Running it here and committing the literal output keeps faker
// out of the client bundle (see AGENTS.md "Bundle" notes). The output is
// `src/domain/data.generated.json`, loaded as an async chunk by catalog.ts so
// the dataset never inflates the main JS bundle regardless of JOB_COUNT.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { faker } from "@faker-js/faker";
import {
	type Employer,
	type Job,
	jobTypes,
	type Location,
	majors,
	type OrganizationType,
	workAuthorizations,
} from "../src/domain/models.ts";

faker.seed(20270201);

// Job count is configurable so the demo can scale toward the 10k target in
// AGENTS.md without editing code: `JOB_COUNT=10000 npm run generate:data`.
// One job is the fixed "featured" fixture, the rest are generated.
const jobCount = Math.max(1, Number(process.env.JOB_COUNT ?? 2000));
const generatedCount = jobCount - 1;

const cities: Location[] = [
	{ city: "Briarport", state: "CA", zip: "94016", lat: 37.77, lng: -122.42 },
	{ city: "Westmere", state: "CA", zip: "94301", lat: 37.44, lng: -122.14 },
	{ city: "Palmetto Reach", state: "FL", zip: "33101", lat: 25.77, lng: -80.19 },
	{ city: "Northwind", state: "NY", zip: "10001", lat: 40.75, lng: -73.99 },
	{ city: "Cedar Falls", state: "IA", zip: "50613", lat: 42.53, lng: -92.45 },
	{ city: "Lakehaven", state: "TX", zip: "75201", lat: 32.78, lng: -96.8 },
];

const employers: Employer[] = Array.from({ length: 40 }, (_, i) => ({
	id: `employer-${i + 1}`,
	name: i === 0 ? "Prismvale Systems" : faker.company.name(),
	headquarters: cities[i % cities.length],
	employeeRange: ["1-10", "11-50", "51-200", "201-500", "500+"][i % 5],
	industry: ["Internet & Software", "Healthcare", "Education", "Financial Services", "Media"][
		i % 5
	],
	organizationType: (
		["Company", "Nonprofit", "Government", "Startup", "University"] as OrganizationType[]
	)[i % 5],
	website: `https://example.com/${i + 1}`,
	openToMessaging: i % 3 !== 0,
}));

const roles = [
	"Software Engineering",
	"Design",
	"Marketing",
	"Data Science",
	"Healthcare",
	"Research",
];
const date = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);

const featured: Job = {
	id: "job-prismvale",
	title: "2027 Intern - Software Engineer",
	employerId: "employer-1",
	description:
		"Build systems that power products and platforms in an AI-enabled development environment.",
	website: "https://example.com/1",
	locations: [cities[0], cities[1]],
	workArrangement: "Hybrid",
	employmentType: "Full-time",
	jobType: "Internship",
	workStudy: false,
	paid: true,
	payAmount: [50, 60],
	payUnit: "hour",
	additionalCompensation: ["Bonus"],
	benefits: ["Mentorship", "Health insurance"],
	majors: ["Computer Science", "Data Science"],
	degreeLevels: ["Bachelor’s", "Master’s"],
	roles: ["Software Engineering"],
	labels: ["AI Training"],
	collection: "Westmere State collections",
	authorization: "US work authorization required",
	visaSponsorship: true,
	opt: true,
	cpt: true,
	interviewingOnCampus: true,
	applicantCount: 8,
	experienceRequired: false,
	postedAt: date(-90),
	deadline: date(17),
	summer2027: true,
	createdOrder: 0,
};

const jobs: Job[] = [
	featured,
	...Array.from({ length: generatedCount }, (_, i): Job => {
		const employer = employers[i % employers.length],
			type = jobTypes[i % jobTypes.length],
			remote = i % 7 === 0,
			loc = cities[(i + 2) % cities.length];
		return {
			id: `job-${i + 1}`,
			title: `${faker.person.jobTitle()} ${type === "Internship" ? "Intern" : ""}`.trim(),
			employerId: employer.id,
			description: faker.lorem.sentences(3),
			website: employer.website,
			locations: remote ? [] : [loc],
			workArrangement: remote ? "Remote" : i % 4 === 0 ? "Hybrid" : "On-site",
			employmentType: i % 3 === 0 ? "Part-time" : "Full-time",
			jobType: type,
			workStudy: i % 11 === 0,
			paid: i % 13 === 0 ? null : i % 17 !== 0,
			payAmount: i % 17 !== 0 ? [18 + (i % 30), 35 + (i % 40)] : undefined,
			payUnit: i % 5 === 0 ? "hour" : "year",
			additionalCompensation: i % 4 === 0 ? ["Bonus"] : [],
			benefits: i % 3 === 0 ? ["Mentorship"] : [],
			majors: [majors[i % majors.length]],
			degreeLevels: [i % 2 ? "Bachelor’s" : "Any degree"],
			roles: [roles[i % roles.length]],
			labels: i % 6 === 0 ? ["AI Training"] : [],
			collection: i % 2 ? "Westmere State collections" : "All jobs",
			authorization: workAuthorizations[i % workAuthorizations.length],
			visaSponsorship: i % 8 === 0,
			opt: i % 5 === 2,
			cpt: i % 5 === 3,
			interviewingOnCampus: i % 9 === 0,
			applicantCount: i % 20,
			experienceRequired: i % 4 !== 0,
			postedAt: date(-1 - (i % 120)),
			deadline: date(20 + (i % 150)),
			startDate: date(30 + (i % 200)),
			summer2027: type === "Internship" && i % 2 === 0,
			createdOrder: i + 1,
		};
	}),
];

const outPath = fileURLToPath(new URL("../src/domain/data.generated.json", import.meta.url));
writeFileSync(outPath, `${JSON.stringify({ cities, employers, jobs })}\n`);
console.log(`Wrote ${jobs.length} jobs and ${employers.length} employers to ${outPath}`);
