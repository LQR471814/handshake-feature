import type { Employer, Job, Location, StudentProfile } from "~/domain/models";

interface SeedData {
	cities: Location[];
	employers: Employer[];
	jobs: Job[];
}

// Demo listings and employers are generated at build time by
// scripts/generate-data.ts into data.generated.json. Importing it dynamically
// keeps @faker-js/faker out of the client bundle and splits the dataset into its
// own async chunk, so the main JS stays small regardless of JOB_COUNT.
// Run `npm run generate:data` to regenerate.
export const loadSeedData = async (): Promise<SeedData> => {
	const data = (await import("~/domain/data.generated.json")) as { default: SeedData };
	return data.default;
};

// The student profile is static and tiny, so it stays inline.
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
