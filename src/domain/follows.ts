import {
	createCollection,
	localOnlyCollectionOptions,
	localStorageCollectionOptions,
} from "@tanstack/db";

interface EmployerFollow {
	employerId: string;
}

const legacyKey = "pathlume.followed-employers";
const storageKey = "pathlume.employer-follows";
const getKey = (follow: EmployerFollow) => follow.employerId;

function readLegacyFollows(raw: string | null): EmployerFollow[] {
	try {
		const stored: unknown = JSON.parse(raw ?? "[]");
		if (Array.isArray(stored)) {
			const ids = new Set(stored.filter((id): id is string => typeof id === "string"));
			return Array.from(ids, (employerId) => ({ employerId }));
		}
	} catch {
		// Invalid legacy data has no follows to migrate.
	}
	return [];
}

export async function openEmployerFollows() {
	let legacyFollows: EmployerFollow[] = [];
	try {
		const storage = window.localStorage;
		if (storage.getItem(storageKey) === null) {
			legacyFollows = readLegacyFollows(storage.getItem(legacyKey));
		}
		const collection = createCollection(
			localStorageCollectionOptions({ id: "employer-follows", storageKey, storage, getKey }),
		);
		await collection.preload();
		if (legacyFollows.length && storage.getItem(storageKey) === null) {
			await collection.insert(legacyFollows).when("settled");
		}
		return collection;
	} catch {
		return createCollection(
			localOnlyCollectionOptions({ id: "employer-follows", getKey, initialData: legacyFollows }),
		);
	}
}
