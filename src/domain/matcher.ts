import type { FilterState, JobListing, Location, StudentProfile } from "~/domain/models";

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
const one = (v: string, s: string[]) => !s.length || s.includes(v);
const noFollowedEmployers: ReadonlySet<string> = new Set();
// The keyword predicate lowercases a 5-field haystack per listing, the single
// most expensive check in a scan. Cache it keyed on the listing so repeated
// rankJobs runs (same debounced keyword, different follow/filter state) reuse
// the work. Keyed on the listing object, so it survives as long as the listing.
const keywordHaystacks = new WeakMap<JobListing, string>();
const keywordHaystack = (listing: JobListing) => {
	let haystack = keywordHaystacks.get(listing);
	if (haystack === undefined) {
		const { job: j, employer: e } = listing;
		haystack = `${j.title} ${j.id} ${e.name} ${j.description} ${j.website}`.toLowerCase();
		keywordHaystacks.set(listing, haystack);
	}
	return haystack;
};
export const matchesJob = (
	listing: JobListing,
	f: FilterState,
	p: StudentProfile,
	followedEmployerIds: ReadonlySet<string> = noFollowedEmployers,
) => {
	const { job: j, employer: e } = listing;
	const keyword = f.keyword ? f.keyword.toLowerCase() : "",
		paid =
			!f.paid ||
			(f.paid === "paid"
				? j.paid === true
				: f.paid === "unpaid"
					? j.paid === false
					: j.paid === null);
	return (
		one(j.employmentType, f.employmentType) &&
		one(j.jobType, f.jobType) &&
		(!f.workStudy || j.workStudy) &&
		paid &&
		any(j.additionalCompensation, f.compensation) &&
		any(j.benefits, f.benefits) &&
		one(j.workArrangement, f.arrangement) &&
		any(j.majors, f.majors) &&
		any(j.degreeLevels, f.degreeLevels) &&
		any(j.roles, f.roles) &&
		one(j.authorization, f.authorization) &&
		(!f.employer || e.name.toLowerCase().includes(f.employer.toLowerCase())) &&
		any(j.labels, f.label) &&
		one(e.industry, f.industry) &&
		one(j.collection, f.collection) &&
		(!f.messaging || e.openToMessaging) &&
		(!f.campusInterview || j.interviewingOnCampus) &&
		(!f.popularMajor || j.majors.includes(p.major)) &&
		(!f.interests || e.industry === p.interests[0]) &&
		one(e.employeeRange, f.employeeRange) &&
		(!f.followedOnly || followedEmployerIds.has(e.id)) &&
		one(e.organizationType, f.organizationType) &&
		(!keyword || keywordHaystack(listing).includes(keyword)) &&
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
	items: readonly JobListing[],
	f: FilterState,
	p: StudentProfile,
	followedEmployerIds?: ReadonlySet<string>,
) => {
	const matched = items.filter((j) => matchesJob(j, f, p, followedEmployerIds));
	if (f.sort === "deadlineAsc")
		return matched.sort(({ job: a }, { job: b }) => a.deadline.localeCompare(b.deadline));
	if (f.sort === "deadlineDesc")
		return matched.sort(({ job: a }, { job: b }) => b.deadline.localeCompare(a.deadline));
	if (f.sort === "postedAsc")
		return matched.sort(({ job: a }, { job: b }) => a.postedAt.localeCompare(b.postedAt));
	if (f.sort === "postedDesc")
		return matched.sort(({ job: a }, { job: b }) => b.postedAt.localeCompare(a.postedAt));
	// relevance: majors match first, then stable creation order. Precompute the
	// match flag once per item so the comparator stays O(1) and avoids `includes`.
	const keyed = matched.map((listing) => ({
		listing,
		match: listing.job.majors.includes(p.major) ? 1 : 0,
		order: listing.job.createdOrder,
	}));
	keyed.sort((a, b) => b.match - a.match || a.order - b.order);
	return keyed.map((k) => k.listing);
};
