import { loadSeedData } from "~/domain/data";
import type { Employer, JobListing } from "~/domain/models";
import { createReactiveCollection, type ReactiveCollection } from "~/lib/reactive-collection";

export type EmployerCollection = ReactiveCollection<Employer>;
export type JobListings = ReactiveCollection<JobListing>;

let catalog: Promise<{
	employerCollection: EmployerCollection;
	jobListings: JobListings;
}> | null = null;

function buildCatalog(seed: Awaited<ReturnType<typeof loadSeedData>>) {
	const employerCollection = createReactiveCollection<Employer>({
		getKey: (employer) => employer.id,
		initialData: seed.employers,
	});

	// The seed data is static, so the job/employer join is computed once here
	// instead of maintained by a live-query engine. Jobs are already ordered by
	// createdOrder in the generated data; keep that order explicitly.
	const employerById = new Map(seed.employers.map((employer) => [employer.id, employer]));
	const listings: JobListing[] = [];
	for (const job of seed.jobs) {
		const employer = employerById.get(job.employerId);
		if (employer) listings.push({ job, employer });
	}
	listings.sort((a, b) => a.job.createdOrder - b.job.createdOrder);

	const jobListings = createReactiveCollection<JobListing>({
		getKey: (listing) => listing.job.id,
		initialData: listings,
	});

	return { employerCollection, jobListings };
}

// Builds the collections once from the async-loaded seed data. Subsequent calls
// return the same instances.
export function loadCatalog() {
	if (!catalog) {
		catalog = loadSeedData().then(buildCatalog);
	}
	return catalog;
}
