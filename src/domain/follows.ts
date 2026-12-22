import { createReactiveCollection, type ReactiveCollection } from "~/lib/reactive-collection";

interface EmployerFollow {
	employerId: string;
}

const legacyKey = "handshake.followed-employers";
const storageKey = "handshake.employer-follows";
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

function readStored(storage: Storage): EmployerFollow[] | null {
	const raw = storage.getItem(storageKey);
	if (raw === null) return null;
	try {
		const parsed: unknown = JSON.parse(raw);
		if (Array.isArray(parsed)) {
			return parsed
				.filter(
					(row): row is EmployerFollow =>
						typeof row === "object" &&
						row !== null &&
						typeof (row as EmployerFollow).employerId === "string",
				)
				.map((row) => ({ employerId: row.employerId }));
		}
	} catch {
		// Corrupt stored data is treated as empty.
	}
	return [];
}

export async function openEmployerFollows(): Promise<ReactiveCollection<EmployerFollow>> {
	let storage: Storage | undefined;
	try {
		storage = window.localStorage;
	} catch {
		storage = undefined;
	}

	// Migrate the legacy id array once, only when the new key is absent.
	let initialData: EmployerFollow[] = [];
	if (storage) {
		const stored = readStored(storage);
		initialData = stored ?? readLegacyFollows(storage.getItem(legacyKey));
	}

	const persist = storage
		? (items: EmployerFollow[]) => {
				try {
					storage.setItem(storageKey, JSON.stringify(items));
				} catch {
					// Persistence failures surface to the UI via the mutation path.
				}
			}
		: undefined;

	const collection = createReactiveCollection<EmployerFollow>({
		getKey,
		initialData,
		onChange: persist,
	});

	// Only establish the new storage key when there is data to persist (migrated
	// legacy follows or a later mutation). Writing an empty array on a fresh first
	// visit would block a legacy migration that arrives on a subsequent load.
	if (storage && readStored(storage) === null && initialData.length) persist?.(collection.toArray);

	return collection;
}
