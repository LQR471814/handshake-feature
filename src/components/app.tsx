import { Bell, ChevronDown, Search, SlidersHorizontal, X } from "@lucide/solid";
import { createMemo, createSignal, flush, onCleanup, Show } from "solid-js";
import { FilterPanel, type FilterTab } from "~/components/filter-panel";
import { JobDetails } from "~/components/job-details";
import { JobResults } from "~/components/job-results";
import { Sidebar } from "~/components/sidebar";
import { control, interactive, pill } from "~/components/ui";
import type { loadCatalog } from "~/domain/catalog";
import { student } from "~/domain/data";
import type { openEmployerFollows } from "~/domain/follows";
import { rankJobs } from "~/domain/matcher";
import { emptyFilters, type FilterState } from "~/domain/models";
import { observeCollection } from "~/lib/observe-collection";

const toolbar =
	"flex items-center gap-2 overflow-auto whitespace-nowrap border-b border-line px-(--main-inset)";
const toolbarButton = `${control} ${interactive} min-w-[134px] justify-between`;
const shortcutButton = `${interactive} flex min-h-8 items-center rounded-full border border-line px-3 py-1 text-subtle mobile:min-h-10`;

export function App(props: {
	follows: Awaited<ReturnType<typeof openEmployerFollows>>;
	catalog: Awaited<ReturnType<typeof loadCatalog>>;
}) {
	const { jobListings, employerCollection } = props.catalog;
	const listings = observeCollection(jobListings);
	const employers = observeCollection(employerCollection);
	const wideViewport = window.matchMedia("(min-width: 1280px)");
	const [desktopFilters, setDesktopFilters] = createSignal(wideViewport.matches);
	const updateLayout = (event: MediaQueryListEvent) => setDesktopFilters(event.matches);
	wideViewport.addEventListener("change", updateLayout);
	onCleanup(() => wideViewport.removeEventListener("change", updateLayout));
	let filterOpener: HTMLButtonElement | undefined;
	let filterDialog: HTMLDialogElement | undefined;
	let searchInput: HTMLInputElement | undefined;
	const [filters, setFilters] = createSignal<FilterState>(emptyFilters()),
		[filterTab, setFilterTab] = createSignal<FilterTab>("Jobs"),
		[selectedId, setSelectedId] = createSignal<string>(),
		[query, setQuery] = createSignal("");
	// `query` drives the input for instant feedback; `debouncedQuery` feeds the
	// matcher so rankJobs runs on a typing pause instead of per keystroke.
	const [debouncedQuery, setDebouncedQuery] = createSignal("");
	let queryTimer: ReturnType<typeof setTimeout> | undefined;
	const updateQuery = (value: string) => {
		setQuery(value);
		clearTimeout(queryTimer);
		queryTimer = setTimeout(() => setDebouncedQuery(value), 150);
	};
	onCleanup(() => clearTimeout(queryTimer));
	const followRows = observeCollection(props.follows);
	const followedEmployers = createMemo(() => new Set(followRows().map((row) => row.employerId)));
	const selected = createMemo(() => {
		const [firstListing] = listings();
		const id = selectedId();
		return (id ? jobListings.get(id) : undefined) ?? firstListing;
	});
	const results = createMemo(() => {
		const f = { ...filters(), keyword: debouncedQuery() };
		// Only track the follow set when the "followed only" filter is active.
		// Otherwise a follow toggle would needlessly re-rank the whole list and
		// force a full <For> reconcile; the per-row button reads follows directly.
		const follows = f.followedOnly ? followedEmployers() : undefined;
		return rankJobs(listings(), f, student, follows);
	});
	const [followError, setFollowError] = createSignal(false);
	const toggleFollow = async (employerId: string) => {
		setFollowError(false);
		try {
			const mutation = props.follows.has(employerId)
				? props.follows.delete(employerId)
				: props.follows.insert({ employerId });
			await mutation.when("settled");
		} catch {
			setFollowError(true);
		}
	};
	const count = createMemo(() =>
		Object.values(filters()).reduce(
			(n, v) =>
				n +
				(Array.isArray(v)
					? v.length
					: typeof v === "boolean" && v
						? 1
						: v && v !== "" && v !== 50 && v !== "relevance"
							? 1
							: 0),
			0,
		),
	);
	const openFilters = (opener: HTMLButtonElement, target?: string) => {
		if (target) {
			setFilterTab("Jobs");
			flush();
		}
		if (!desktopFilters()) {
			filterOpener = opener;
			filterDialog?.showModal();
		}
		if (target) document.getElementById(target)?.focus();
	};
	const closeFilters = () => {
		filterDialog?.close();
		filterOpener?.focus();
	};
	const clearSearch = () => {
		updateQuery("");
		clearTimeout(queryTimer);
		setDebouncedQuery("");
		searchInput?.focus();
	};
	const clearFilters = () => setFilters({ ...emptyFilters(), sort: filters().sort });
	const applyShortcut = (shortcut: Partial<FilterState>) =>
		setFilters({ ...filters(), ...shortcut });
	return (
		<div class="flex h-screen supports-[height:100dvh]:h-dvh">
			<Sidebar />
			<main class="grid min-w-0 flex-1 grid-rows-[auto_auto_auto_minmax(0,1fr)]">
				<header class="flex h-15.25 items-center gap-5 border-b border-line px-(--main-inset) mobile:gap-3">
					<b>Jobs</b>
					<b class="flex h-full items-center border-b-2">Search</b>
					<span class="text-muted">Saved</span>
					<div class="ml-auto flex items-center gap-4">
						<Bell />
						<span class="-mt-5 -ml-5.5 rounded-full bg-notice px-1.5 py-0.75 text-[0.69rem] text-white">
							9
						</span>
						<span class="rounded-full border-2 border-avatar-border px-2 py-1">S</span>
					</div>
				</header>
				<section class={`${toolbar} py-3`}>
					<label
						class={`${control} min-w-38.75 flex-[0_1_372px] focus-within:outline-2 focus-within:outline-pine mobile:min-w-0 mobile:flex-[0_0_min(46vw,250px)]`}
					>
						<Search size={18} class="shrink-0" />
						<input
							ref={searchInput}
							class="w-full min-w-0 outline-none"
							value={query()}
							onInput={(e) => updateQuery(e.currentTarget.value)}
							placeholder="Describe a job you want"
						/>
						<Show when={query()}>
							<button
								type="button"
								class={`${interactive} grid size-6 shrink-0 place-items-center rounded-full text-muted`}
								aria-label="Clear search"
								onClick={clearSearch}
							>
								<X size={16} />
							</button>
						</Show>
					</label>
					<button
						type="button"
						class={`${control} ${interactive} font-bold wide:hidden`}
						aria-haspopup="dialog"
						aria-controls="filter-drawer"
						onClick={(event) => openFilters(event.currentTarget)}
					>
						<SlidersHorizontal size={17} /> Filters{" "}
						{count() > 0 && <span class={pill}>{count()}</span>}
					</button>
					<button type="button" class={toolbarButton}>
						Westmere State collections <ChevronDown size={16} />
					</button>
					<button
						type="button"
						class={toolbarButton}
						onClick={(event) => openFilters(event.currentTarget, "job-location")}
					>
						Location <ChevronDown size={16} />
					</button>
					<button
						type="button"
						class={toolbarButton}
						onClick={(event) => openFilters(event.currentTarget, "facet-jobType")}
					>
						Job type <ChevronDown size={16} />
					</button>
				</section>
				<section class={`${toolbar} py-2`}>
					<span class="text-muted">Shortcuts</span>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ noExperience: true })}
					>
						🌱 No experience required
					</button>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ under10: true })}
					>
						🤫 Under 10 applicants
					</button>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ summer2027: true })}
					>
						☀️ Summer 2027 Internships
					</button>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ onCampus: true })}
					>
						🏢 On campus
					</button>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ aiTraining: true })}
					>
						🟢 AI Training
					</button>
					<button
						type="button"
						class={shortcutButton}
						onClick={() => applyShortcut({ visaSponsorship: true })}
					>
						🌎 US visa sponsorship
					</button>
				</section>
				<section class="grid min-h-0 grid-cols-[minmax(290px,38%)_minmax(0,1fr)] wide:grid-cols-[minmax(290px,31%)_minmax(0,1fr)_380px] mobile:grid-cols-1">
					<JobResults
						results={results()}
						selectedJobId={selected()?.job.id}
						sort={filters().sort}
						followedEmployerIds={followedEmployers()}
						onSort={(sort) => setFilters({ ...filters(), sort })}
						onSelect={setSelectedId}
						onToggleFollow={toggleFollow}
						onClear={clearFilters}
					/>
					<JobDetails
						listing={selected()}
						followedEmployerIds={followedEmployers()}
						onToggleFollow={toggleFollow}
						followError={followError()}
					/>
					<Show
						when={desktopFilters()}
						fallback={
							// biome-ignore lint/a11y/useKeyWithClickEvents: Backdrop clicks dismiss the dialog. Keyboard users can press Escape.
							<dialog
								id="filter-drawer"
								class="filter-drawer inset-y-0 right-0 left-auto m-0 h-full max-h-none w-[min(416px,100vw)] max-w-none text-inherit"
								ref={filterDialog}
								aria-labelledby="filters-title"
								onCancel={(event) => {
									event.preventDefault();
									closeFilters();
								}}
								onClick={(event) => {
									if (event.target === event.currentTarget) closeFilters();
								}}
							>
								<FilterPanel
									filters={filters()}
									employers={employers()}
									tab={filterTab()}
									count={count()}
									onTabChange={setFilterTab}
									onChange={setFilters}
									onClose={closeFilters}
								/>
							</dialog>
						}
					>
						<aside class="min-h-0 min-w-0 border-l border-line" aria-labelledby="filters-title">
							<FilterPanel
								filters={filters()}
								employers={employers()}
								tab={filterTab()}
								count={count()}
								onTabChange={setFilterTab}
								onChange={setFilters}
							/>
						</aside>
					</Show>
				</section>
			</main>
		</div>
	);
}
