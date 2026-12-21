import { faker } from "@faker-js/faker";
import type { Employer, Job, JobType, Location, OrganizationType, StudentProfile } from "./models";

faker.seed(20270201);
export const cities: Location[] = [
	{ city: "Briarport", state: "CA", zip: "94016", lat: 37.77, lng: -122.42 },
	{ city: "Westmere", state: "CA", zip: "94301", lat: 37.44, lng: -122.14 },
	{
		city: "Palmetto Reach",
		state: "FL",
		zip: "33101",
		lat: 25.77,
		lng: -80.19,
	},
	{ city: "Northwind", state: "NY", zip: "10001", lat: 40.75, lng: -73.99 },
	{ city: "Cedar Falls", state: "IA", zip: "50613", lat: 42.53, lng: -92.45 },
	{ city: "Lakehaven", state: "TX", zip: "75201", lat: 32.78, lng: -96.8 },
];
export const employers: Employer[] = Array.from({ length: 40 }, (_, i) => ({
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
const getEmployer = (id: string) => {
	const employer = employers.find((employer) => employer.id === id);
	if (!employer) throw new Error(`Unknown employer: ${id}`);
	return employer;
};
const types: JobType[] = [
	"Job",
	"Internship",
	"Gig work",
	"AI Training",
	"On Campus",
	"Cooperative Education",
	"Experiential Learning",
	"Volunteer",
	"Fellowship",
	"Graduate School",
];
const roles = [
	"Software Engineering",
	"Design",
	"Marketing",
	"Data Science",
	"Healthcare",
	"Research",
];
const majors = ["Computer Science", "Design", "Business", "Biology", "Data Science"];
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
export const jobs: Job[] = [
	featured,
	...Array.from({ length: 249 }, (_, i) => {
		const employerId = `employer-${(i % 40) + 1}`,
			type = types[i % types.length],
			remote = i % 7 === 0,
			loc = cities[(i + 2) % cities.length];
		return {
			id: `job-${i + 1}`,
			title: `${faker.person.jobTitle()} ${type === "Internship" ? "Intern" : ""}`.trim(),
			employerId,
			description: faker.lorem.sentences(3),
			website: getEmployer(employerId).website,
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
			authorization: (
				[
					"US work authorization required",
					"US work authorization not required",
					"OPT",
					"CPT",
					"Unknown",
				] as const
			)[i % 5],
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
		} as Job;
	}),
];
export const student: StudentProfile = {
	major: "Computer Science",
	school: "Westmere State",
	schoolYear: "Junior",
	graduationDate: "May 2028",
	workAuthorization: "US citizen",
	gpa: 3.6,
	interests: ["Internet & Software", "AI"],
	preferredRoles: ["Software Engineering", "Data Science"],
};
export const getEmployerForJob = (job: Job) => getEmployer(job.employerId);
