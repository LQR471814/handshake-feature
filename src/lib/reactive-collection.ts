// Minimal reactive key-value collection with the surface observeCollection and
// app.tsx depend on: toArray, get, has, insert, delete, subscribeChanges, and a
// mutation handle whose `.when("settled")` resolves once the change is applied.
// This replaces the TanStack DB collections for this app's needs (static job
// data and a small localStorage-backed follow set) without the live-query
// engine. See AGENTS.md: rankJobs is the canonical filter path.

type Listener = () => void;

export interface Mutation {
	when(state: "settled"): Promise<void>;
}

const settled: Mutation = { when: () => Promise.resolve() };

export interface ReactiveCollection<T> {
	readonly toArray: T[];
	get(key: string): T | undefined;
	has(key: string): boolean;
	insert(items: T | T[]): Mutation;
	delete(key: string): Mutation;
	subscribeChanges(
		callback: Listener,
		options: { includeInitialState: boolean },
	): { unsubscribe(): void };
}

export function createReactiveCollection<T>(options: {
	getKey: (item: T) => string;
	initialData?: readonly T[];
	// Called after every mutation with the full item list, e.g. to persist.
	onChange?: (items: T[]) => void;
}): ReactiveCollection<T> {
	const { getKey, onChange } = options;
	const map = new Map<string, T>();
	for (const item of options.initialData ?? []) map.set(getKey(item), item);
	const listeners = new Set<Listener>();

	// Snapshot the array and invalidate it only on change, so repeated reads
	// between mutations are free.
	let snapshot: T[] | null = null;
	const toArray = () => {
		if (snapshot === null) snapshot = [...map.values()];
		return snapshot;
	};
	const notify = () => {
		snapshot = null;
		onChange?.(toArray());
		for (const listener of listeners) listener();
	};

	return {
		get toArray() {
			return toArray();
		},
		get: (key) => map.get(key),
		has: (key) => map.has(key),
		insert(items) {
			for (const item of Array.isArray(items) ? items : [items]) {
				map.set(getKey(item), item);
			}
			notify();
			return settled;
		},
		delete(key) {
			if (map.delete(key)) notify();
			return settled;
		},
		subscribeChanges(callback, { includeInitialState }) {
			listeners.add(callback);
			if (includeInitialState) callback();
			return {
				unsubscribe() {
					listeners.delete(callback);
				},
			};
		},
	};
}
