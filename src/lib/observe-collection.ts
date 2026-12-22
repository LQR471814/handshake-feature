import { createSignal, onCleanup, runWithOwner } from "solid-js";

export function observeCollection<T>(collection: {
	readonly toArray: T[];
	subscribeChanges: (
		callback: () => void,
		options: { includeInitialState: boolean },
	) => { unsubscribe(): void };
}) {
	const [rows, setRows] = createSignal(collection.toArray);
	const subscription = collection.subscribeChanges(
		() => runWithOwner(null, () => setRows(collection.toArray)),
		{ includeInitialState: true },
	);
	onCleanup(() => subscription.unsubscribe());
	return rows;
}
