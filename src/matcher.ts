import { getEmployerForJob, student } from "./data";
import type { FilterState, Job, Location, StudentProfile } from "./models";

const distance = (a: Location, b: Location) => {
	const r = 3958.8,
		la = ((b.lat - a.lat) * Math.PI) / 180,
		lo = ((b.lng - a.lng) * Math.PI) / 180,
		x =
			Math.sin(la / 2) ** 2 +
			Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(lo / 2) ** 2;
	return 2 * r * Math.asin(Math.sqrt(x));
};
export const matchesLocation = (locations: Location[], query: string, radius: number) => {
	if (!query) return true;
	const q = query.toLowerCase(),
		found = locations.find(
			(l) => l.city.toLowerCase() === q || l.state.toLowerCase() === q || l.zip === query,
		);
	return (
		!!found &&
		(found.state.toLowerCase() === q ||
			locations.some((l) => l.state === found.state && distance(l, found) <= radius))
	);
};
const any = (v: string[], s: string[]) => !s.length || s.some((x) => v.includes(x));
const noFollowedEmployers: ReadonlySet<string> = new Set();
export const matchesJob = (
	j: Job,
	f: FilterState,
	p: StudentProfile = student,
	followedEmployerIds: ReadonlySet<string> = noFollowedEmployers,
) => {
	const e = getEmployerForJob(j),
		text = `${j.title} ${j.id} ${e.name} ${j.description} ${j.website}`.toLowerCase(),
		paid =
			!f.paid ||
			(f.paid === "paid"
				? j.paid === true
				: f.paid === "unpaid"
					? j.paid === false
					: j.paid === null);
	return (
		any([j.employmentType], f.employmentType) &&
		any([j.jobType], f.jobType) &&
		(!f.workStudy || j.workStudy) &&
		paid &&
		any(j.additionalCompensation, f.compensation) &&
		any(j.benefits, f.benefits) &&
		any([j.workArrangement], f.arrangement) &&
		any(j.majors, f.majors) &&
		any(j.degreeLevels, f.degreeLevels) &&
		any(j.roles, f.roles) &&
		any([j.authorization], f.authorization) &&
		(!f.employer || e.name.toLowerCase().includes(f.employer.toLowerCase())) &&
		any(j.labels, f.label) &&
		any([e.industry], f.industry) &&
		any([j.collection], f.collection) &&
		(!f.messaging || e.openToMessaging) &&
		(!f.campusInterview || j.interviewingOnCampus) &&
		(!f.popularMajor || j.majors.includes(p.major)) &&
		(!f.interests || e.industry === p.interests[0]) &&
		any([e.employeeRange], f.employeeRange) &&
		(!f.followedOnly || followedEmployerIds.has(e.id)) &&
		any([e.organizationType], f.organizationType) &&
		(!f.keyword || text.includes(f.keyword.toLowerCase())) &&
		(!f.noExperience || !j.experienceRequired) &&
		(!f.under10 || j.applicantCount < 10) &&
		(!f.summer2027 || j.summer2027) &&
		(!f.onCampus || j.jobType === "On Campus") &&
		(!f.aiTraining || j.labels.includes("AI Training") || j.jobType === "AI Training") &&
		(!f.visaSponsorship || j.visaSponsorship) &&
		matchesLocation(j.locations, f.location, f.radius) &&
		matchesLocation([e.headquarters], f.headquarters, f.radius)
	);
};
export const rankJobs = (
	items: Job[],
	f: FilterState,
	p: StudentProfile = student,
	followedEmployerIds?: ReadonlySet<string>,
) =>
	items
		.filter((j) => matchesJob(j, f, p, followedEmployerIds))
		.sort((a, b) =>
			f.sort === "deadlineAsc"
				? a.deadline.localeCompare(b.deadline)
				: f.sort === "deadlineDesc"
					? b.deadline.localeCompare(a.deadline)
					: f.sort === "postedAsc"
						? a.postedAt.localeCompare(b.postedAt)
						: f.sort === "postedDesc"
							? b.postedAt.localeCompare(a.postedAt)
							: (b.majors.includes(p.major) ? 1 : 0) - (a.majors.includes(p.major) ? 1 : 0) ||
								a.createdOrder - b.createdOrder,
		);
