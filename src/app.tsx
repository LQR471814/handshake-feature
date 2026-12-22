import { Bell, ChevronDown, Search, SlidersHorizontal } from "@lucide/solid";
import { createMemo, createSignal, flush, onCleanup, Show } from "solid-js";
import { employerCollection, jobListings } from "./catalog";
import { student } from "./data";
import { FilterPanel, type FilterTab } from "./filter-panel";
import type { openEmployerFollows } from "./follows";
import { JobDetails } from "./job-details";
import { JobResults } from "./job-results";
import { rankJobs } from "./matcher";
import { emptyFilters, type FilterState } from "./models";
import { observeCollection } from "./observe-collection";
import { Sidebar } from "./sidebar";

export function App(props: { follows: Awaited<ReturnType<typeof openEmployerFollows>> }) {
	const listings = observeCollection(jobListings);
	const employers = observeCollection(employerCollection);
	const wideViewport = window.matchMedia("(min-width: 1280px)");
	const [desktopFilters, setDesktopFilters] = createSignal(wideViewport.matches);
	const updateLayout = (event: MediaQueryListEvent) => setDesktopFilters(event.matches);
	wideViewport.addEventListener("change", updateLayout);
	onCleanup(() => wideViewport.removeEventListener("change", updateLayout));
	let filterOpener: HTMLButtonElement | undefined;
	let filterDialog: HTMLDialogElement | undefined;
	const [filters, setFilters] = createSignal<FilterState>(emptyFilters()),
		[filterTab, setFilterTab] = createSignal<FilterTab>("Jobs"),
		[selectedId, setSelectedId] = createSignal<string>(),
		[query, setQuery] = createSignal("");
	const followRows = observeCollection(props.follows);
	const followedEmployers = createMemo(() => new Set(followRows().map((row) => row.employerId)));
	const selected = createMemo(() => {
		const [firstListing] = listings();
		const id = selectedId();
		return (id ? jobListings.get(id) : undefined) ?? firstListing;
	});
	const results = createMemo(() =>
		rankJobs(listings(), { ...filters(), keyword: query() }, student, followedEmployers()),
	);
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
	const clear = () => {
		setFilters(emptyFilters());
		setQuery("");
	};
	const applyShortcut = (shortcut: Partial<FilterState>) =>
		setFilters({ ...filters(), ...shortcut });
	return (
		<div class="app">
			<Sidebar />
			<main class="main">
				<header class="top">
					<b>Jobs</b>
					<b class="active-link">Search</b>
					<span class="muted">Saved</span>
					<div class="top-right">
						<Bell />
						<span class="badge">9</span>
						<span class="avatar">S</span>
					</div>
				</header>
				<section class="toolbar">
					<label class="searchbox">
						<Search size={18} />
						<input
							value={query()}
							onInput={(e) => setQuery(e.currentTarget.value)}
							placeholder="Describe a job you want"
						/>
					</label>
					<button
						type="button"
						class="filter-button"
						aria-haspopup="dialog"
						aria-controls="filter-drawer"
						onClick={(event) => openFilters(event.currentTarget)}
					>
						<SlidersHorizontal size={17} /> Filters{" "}
						{count() > 0 && <span class="pill-count">{count()}</span>}
					</button>
					<button type="button" class="select">
						Westmere State collections <ChevronDown size={16} />
					</button>
					<button
						type="button"
						class="select"
						onClick={(event) => openFilters(event.currentTarget, "job-location")}
					>
						Location <ChevronDown size={16} />
					</button>
					<button
						type="button"
						class="select"
						onClick={(event) => openFilters(event.currentTarget, "facet-jobType")}
					>
						Job type <ChevronDown size={16} />
					</button>
					<button type="button" class="clear-top" onClick={clear}>
						Clear all
					</button>
				</section>
				<section class="shortcuts">
					<span class="muted">Shortcuts</span>
					<button type="button" onClick={() => applyShortcut({ noExperience: true })}>
						🌱 No experience required
					</button>
					<button type="button" onClick={() => applyShortcut({ under10: true })}>
						🤫 Under 10 applicants
					</button>
					<button type="button" onClick={() => applyShortcut({ summer2027: true })}>
						☀️ Summer 2027 Internships
					</button>
					<button type="button" onClick={() => applyShortcut({ onCampus: true })}>
						🏢 On campus
					</button>
					<button type="button" onClick={() => applyShortcut({ aiTraining: true })}>
						🟢 AI Training
					</button>
					<button type="button" onClick={() => applyShortcut({ visaSponsorship: true })}>
						🌎 US visa sponsorship
					</button>
				</section>
				<section class="content">
					<JobResults
						results={results()}
						selectedJobId={selected()?.job.id}
						sort={filters().sort}
						followedEmployerIds={followedEmployers()}
						onSort={(sort) => setFilters({ ...filters(), sort })}
						onSelect={setSelectedId}
						onToggleFollow={toggleFollow}
						onClear={clear}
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
								class="filter-drawer"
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
								<div class="filters">
									<FilterPanel
										filters={filters()}
										employers={employers()}
										tab={filterTab()}
										count={count()}
										onTabChange={setFilterTab}
										onChange={setFilters}
										onClose={closeFilters}
									/>
								</div>
							</dialog>
						}
					>
						<aside class="filters filter-column" aria-labelledby="filters-title">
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
