import {
	BasicIndex,
	createCollection,
	createLiveQueryCollection,
	eq,
	localOnlyCollectionOptions,
} from "@tanstack/db";
import { loadSeedData } from "~/domain/data";

export type EmployerCollection = Awaited<ReturnType<typeof loadCatalog>>["employerCollection"];
export type JobListings = Awaited<ReturnType<typeof loadCatalog>>["jobListings"];

let catalog: Promise<{
	employerCollection: ReturnType<typeof buildCatalog>["employerCollection"];
	jobListings: ReturnType<typeof buildCatalog>["jobListings"];
}> | null = null;

function buildCatalog(seed: Awaited<ReturnType<typeof loadSeedData>>) {
	const employerCollection = createCollection(
		localOnlyCollectionOptions({
			id: "employers",
			getKey: (employer) => employer.id,
			initialData: seed.employers,
		}),
	);
	const jobCollection = createCollection(
		localOnlyCollectionOptions({
			id: "jobs",
			getKey: (job) => job.id,
			initialData: seed.jobs,
		}),
	);
	jobCollection.createIndex((job) => job.employerId, { indexType: BasicIndex });

	const jobListings = createLiveQueryCollection({
		getKey: (listing) => listing.job.id,
		query: (q) =>
			q
				.from({ job: jobCollection })
				.innerJoin({ employer: employerCollection }, ({ job, employer }) =>
					eq(job.employerId, employer.id),
				)
				.orderBy(({ job }) => job.createdOrder)
				.select(({ job, employer }) => ({ job, employer })),
	});

	return { employerCollection, jobListings };
}

// Builds the collections once from the async-loaded seed data. Subsequent calls
// return the same instances, matching TanStack DB's "build collections once"
// guidance.
export function loadCatalog() {
	if (!catalog) {
		catalog = loadSeedData().then(async (seed) => {
			const built = buildCatalog(seed);
			await built.jobListings.preload();
			return built;
		});
	}
	return catalog;
}
