export type EmploymentType = "Full-time" | "Part-time";
export const jobTypes = [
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
] as const;
export type JobType = (typeof jobTypes)[number];
export type WorkArrangement = "On-site" | "Remote" | "Hybrid";
export type PayUnit = "hour" | "year" | "month" | "project";
export const workAuthorizations = [
	"US work authorization required",
	"US work authorization not required",
	"OPT",
	"CPT",
	"Unknown",
] as const;
export type Authorization = (typeof workAuthorizations)[number];
export const majors = [
	"Computer Science",
	"Design",
	"Business",
	"Biology",
	"Data Science",
] as const;
export type OrganizationType = "Company" | "Nonprofit" | "Government" | "Startup" | "University";
export interface Location {
	city: string;
	state: string;
	zip: string;
	lat: number;
	lng: number;
}
export interface Employer {
	id: string;
	name: string;
	headquarters: Location;
	employeeRange: string;
	industry: string;
	organizationType: OrganizationType;
	website: string;
	openToMessaging: boolean;
}
export interface Job {
	id: string;
	title: string;
	employerId: string;
	description: string;
	website: string;
	locations: Location[];
	workArrangement: WorkArrangement;
	employmentType: EmploymentType;
	jobType: JobType;
	workStudy: boolean;
	paid: boolean | null;
	payAmount?: [number, number];
	payUnit?: PayUnit;
	additionalCompensation: string[];
	benefits: string[];
	majors: string[];
	degreeLevels: string[];
	roles: string[];
	labels: string[];
	collection: string;
	authorization: Authorization;
	visaSponsorship: boolean;
	opt: boolean;
	cpt: boolean;
	interviewingOnCampus: boolean;
	applicantCount: number;
	experienceRequired: boolean;
	postedAt: string;
	deadline: string;
	startDate?: string;
	summer2027: boolean;
	createdOrder: number;
}
export interface JobListing {
	job: Job;
	employer: Employer;
}
export interface StudentProfile {
	major: string;
	school: string;
	schoolYear: string;
	graduationDate: string;
	workAuthorization: string;
	gpa: number;
	interests: string[];
	preferredRoles: string[];
}
export interface FilterState {
	employmentType: EmploymentType[];
	jobType: JobType[];
	workStudy: boolean;
	location: string;
	radius: number;
	paid: "paid" | "unpaid" | "undisclosed" | null;
	compensation: string[];
	benefits: string[];
	arrangement: WorkArrangement[];
	majors: string[];
	degreeLevels: string[];
	roles: string[];
	authorization: Authorization[];
	employer: string;
	label: string[];
	industry: string[];
	collection: string[];
	messaging: boolean;
	campusInterview: boolean;
	popularMajor: boolean;
	interests: boolean;
	employeeRange: string[];
	headquarters: string;
	followedOnly: boolean;
	organizationType: OrganizationType[];
	keyword: string;
	noExperience: boolean;
	under10: boolean;
	summer2027: boolean;
	onCampus: boolean;
	aiTraining: boolean;
	visaSponsorship: boolean;
	sort: "relevance" | "deadlineAsc" | "deadlineDesc" | "postedAsc" | "postedDesc";
}
export const emptyFilters = (): FilterState => ({
	employmentType: [],
	jobType: [],
	workStudy: false,
	location: "",
	radius: 50,
	paid: null,
	compensation: [],
	benefits: [],
	arrangement: [],
	majors: [],
	degreeLevels: [],
	roles: [],
	authorization: [],
	employer: "",
	label: [],
	industry: [],
	collection: [],
	messaging: false,
	campusInterview: false,
	popularMajor: false,
	interests: false,
	employeeRange: [],
	headquarters: "",
	followedOnly: false,
	organizationType: [],
	keyword: "",
	noExperience: false,
	under10: false,
	summer2027: false,
	onCampus: false,
	aiTraining: false,
	visaSponsorship: false,
	sort: "relevance",
});
