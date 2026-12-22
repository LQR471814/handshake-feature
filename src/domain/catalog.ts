import {
	BasicIndex,
	createCollection,
	createLiveQueryCollection,
	eq,
	localOnlyCollectionOptions,
} from "@tanstack/db";
import { employers, jobs } from "~/domain/data";

export const employerCollection = createCollection(
	localOnlyCollectionOptions({
		id: "employers",
		getKey: (employer) => employer.id,
		initialData: employers,
	}),
);
const jobCollection = createCollection(
	localOnlyCollectionOptions({
		id: "jobs",
		getKey: (job) => job.id,
		initialData: jobs,
	}),
);
jobCollection.createIndex((job) => job.employerId, { indexType: BasicIndex });

export const jobListings = createLiveQueryCollection({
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
