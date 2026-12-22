import { createEffect, createMemo, createSignal, For, onCleanup } from "solid-js";

// Lightweight windowing for long lists. Renders only the rows overlapping the
// viewport plus an overscan margin, using measured heights with an estimate
// fallback. Keeps DOM node count bounded as the result set grows (the matcher
// stays fast well past 10k, but rendering every row does not).
export function VirtualList<T>(props: {
	each: readonly T[];
	estimateHeight: number;
	overscan?: number;
	class?: string;
	children: (item: T, index: () => number) => unknown;
}) {
	let container: HTMLDivElement | undefined;
	const [scrollTop, setScrollTop] = createSignal(0);
	const [viewport, setViewport] = createSignal(0);
	const heights = new Map<number, number>();
	const [measureVersion, setMeasureVersion] = createSignal(0);
	const overscan = () => props.overscan ?? 6;

	const heightOf = (index: number) => heights.get(index) ?? props.estimateHeight;

	// Prefix offsets rebuilt when measurements or the list change. For bounded
	// result sizes this is cheap and keeps positioning exact for measured rows.
	const offsets = createMemo(() => {
		measureVersion();
		const n = props.each.length;
		const starts = new Array<number>(n + 1);
		starts[0] = 0;
		for (let i = 0; i < n; i++) starts[i + 1] = starts[i] + heightOf(i);
		return starts;
	});

	const range = createMemo(() => {
		const starts = offsets();
		const n = props.each.length;
		if (n === 0) return { start: 0, end: 0 };
		const top = scrollTop();
		const bottom = top + viewport();
		// Binary search for the first row whose bottom edge is below the viewport top.
		let lo = 0;
		let hi = n;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (starts[mid + 1] <= top) lo = mid + 1;
			else hi = mid;
		}
		let end = lo;
		while (end < n && starts[end] < bottom) end++;
		const over = overscan();
		return { start: Math.max(0, lo - over), end: Math.min(n, end + over) };
	});

	const visible = createMemo(() => {
		const { start, end } = range();
		const out: { item: T; index: number }[] = [];
		for (let i = start; i < end; i++) out.push({ item: props.each[i], index: i });
		return out;
	});

	const totalHeight = () => offsets()[props.each.length];

	const onScroll = () => {
		if (container) setScrollTop(container.scrollTop);
	};

	createEffect(
		() => {
			if (!container) return undefined;
			setViewport(container.clientHeight);
			const resize = new ResizeObserver(() => {
				if (container) setViewport(container.clientHeight);
			});
			resize.observe(container);
			return resize;
		},
		(resize) => {
			if (resize) onCleanup(() => resize.disconnect());
		},
	);

	const measure = (index: number, el: HTMLElement) => {
		const h = el.getBoundingClientRect().height;
		if (h > 0 && heights.get(index) !== h) {
			heights.set(index, h);
			setMeasureVersion((v) => v + 1);
		}
	};

	return (
		<div ref={container} class={props.class} onScroll={onScroll}>
			<div style={{ height: `${totalHeight()}px`, position: "relative" }}>
				<For each={visible()}>
					{(entry) => {
						const setRow = (el: HTMLDivElement) =>
							queueMicrotask(() => {
								if (el.isConnected) measure(entry.index, el);
							});
						return (
							<div
								ref={setRow}
								style={{
									position: "absolute",
									top: `${offsets()[entry.index]}px`,
									left: "0",
									right: "0",
								}}
							>
								{props.children(entry.item, () => entry.index) as never}
							</div>
						);
					}}
				</For>
			</div>
		</div>
	);
}
