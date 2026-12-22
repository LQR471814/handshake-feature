// @ts-nocheck

import {
	Bell,
	Bookmark,
	BriefcaseBusiness,
	Building2,
	CalendarDays,
	ChevronDown,
	Compass,
	GraduationCap,
	MailOpen,
	MapPin,
	PanelsTopLeft,
	Rocket,
	Search,
	SlidersHorizontal,
	Sparkles,
	UsersRound,
	X,
} from "@lucide/solid";
import { render } from "@solidjs/web";
import { createMemo, createSignal, For, flush, onCleanup, Show } from "solid-js";
import { employers, getEmployerForJob, jobs } from "./data";
import { rankJobs } from "./matcher";
import { emptyFilters, type FilterState, type Job } from "./models";
import "./styles.css";

const railGroups = [
	[
		{ label: "Home", icon: Compass },
		{ label: "Jobs", icon: BriefcaseBusiness },
		{ label: "Career center", icon: GraduationCap },
	],
	[
		{ label: "Inbox", icon: MailOpen },
		{ label: "Events", icon: CalendarDays },
		{ label: "People", icon: UsersRound },
		{ label: "Employers", icon: Building2 },
		{ label: "Feed", icon: PanelsTopLeft },
	],
	[
		{ label: "Handshake Skills Studio", icon: Sparkles },
		{ label: "Showcase", icon: Rocket },
	],
];
type Facet = [keyof FilterState, string, string[]];
const jobFacets: Facet[] = [
	["employmentType", "Employment type", ["Full-time", "Part-time"]],
	[
		"jobType",
		"Job type",
		[
			"Job",
			"Internship",
			"Gig work",
			"AI Training",
			"On Campus",
			"Cooperative Education",
			"Experiential Learning",
			"Volunteer",
			"Fellowship",
			"Graduate School",
		],
	],
	["arrangement", "Work arrangement", ["On-site", "Remote", "Hybrid"]],
	["majors", "Majors", ["Computer Science", "Design", "Business", "Biology", "Data Science"]],
	["degreeLevels", "Degree level", ["Any degree", "Bachelor’s", "Master’s"]],
	[
		"authorization",
		"US work authorization",
		[
			"US work authorization required",
			"US work authorization not required",
			"OPT",
			"CPT",
			"Unknown",
		],
	],
];
const employerFacets: Facet[] = [
	[
		"employeeRange",
		"Company size",
		[...new Set(employers.map((employer) => employer.employeeRange))],
	],
	["industry", "Industry", [...new Set(employers.map((employer) => employer.industry))].sort()],
	[
		"organizationType",
		"Organization type",
		[...new Set(employers.map((employer) => employer.organizationType))].sort(),
	],
];
const headquarters = [
	...new Map(employers.map(({ headquarters }) => [headquarters.zip, headquarters])).values(),
].sort((a, b) => a.city.localeCompare(b.city));
const followedStorageKey = "pathlume.followed-employers";

function loadFollowedEmployers(): ReadonlySet<string> {
	try {
		const stored = JSON.parse(localStorage.getItem(followedStorageKey) ?? "[]");
		if (Array.isArray(stored)) {
			return new Set(stored.filter((id) => typeof id === "string"));
		}
	} catch {
		// Following remains available for the current session.
	}
	return new Set();
}
const toggle = (f: FilterState, key: keyof FilterState, value: string): FilterState => {
	const current = f[key];
	if (!Array.isArray(current)) return f;
	const next = current.includes(value) ? current.filter((x) => x !== value) : [...current, value];
	return { ...f, [key]: next };
};
function App() {
	const wideViewport = window.matchMedia("(min-width: 1280px)");
	const [desktopFilters, setDesktopFilters] = createSignal(wideViewport.matches);
	const updateLayout = (event: MediaQueryListEvent) => setDesktopFilters(event.matches);
	wideViewport.addEventListener("change", updateLayout);
	onCleanup(() => wideViewport.removeEventListener("change", updateLayout));
	let filterOpener: HTMLButtonElement | undefined;
	let filterDialog: HTMLDialogElement | undefined;
	const [activeRailItem, setActiveRailItem] = createSignal("Jobs");
	const [filters, setFilters] = createSignal<FilterState>(emptyFilters()),
		[filterTab, setFilterTab] = createSignal("Jobs"),
		[selected, setSelected] = createSignal<Job>(jobs[0]),
		[query, setQuery] = createSignal("");
	const [followedEmployers, setFollowedEmployers] = createSignal(loadFollowedEmployers());
	const results = createMemo(() =>
		rankJobs(jobs, { ...filters(), keyword: query() }, undefined, followedEmployers()),
	);
	const toggleFollow = (employerId: string) => {
		const next = new Set(followedEmployers());
		if (!next.delete(employerId)) next.add(employerId);
		setFollowedEmployers(next);
		try {
			localStorage.setItem(followedStorageKey, JSON.stringify([...next]));
		} catch {
			// Keep the in-memory selection when storage is unavailable.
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
	const shortcut = (name: string) => {
		const f: Partial<FilterState> = {};
		if (name === "intern") f.jobType = ["Internship"];
		if (name === "campus") f.onCampus = true;
		if (name === "ai") f.aiTraining = true;
		if (name === "visa") f.visaSponsorship = true;
		if (name === "experience") f.noExperience = true;
		if (name === "applicants") f.under10 = true;
		if (name === "summer") f.summer2027 = true;
		setFilters({ ...filters(), ...f });
	};
	const FollowButton = (props: { employerId: string; mobile?: boolean }) => {
		const following = () => followedEmployers().has(props.employerId);
		const employerName = () => employers.find((employer) => employer.id === props.employerId)?.name;
		return (
			<button
				type="button"
				class={["follow-button", { "mobile-follow": props.mobile }]}
				aria-label={`Follow ${employerName()}`}
				aria-pressed={following() ? "true" : "false"}
				onClick={() => toggleFollow(props.employerId)}
			>
				{following() ? "Following" : "Follow"}
			</button>
		);
	};
	const FilterFacet = (props: { facet: Facet }) => {
		const [key, label, values] = props.facet;
		return (
			<fieldset class="facet">
				<legend tabindex="-1" id={`facet-${key}`}>
					{label}
				</legend>
				<For each={values}>
					{(value) => (
						<label>
							<input
								type="checkbox"
								checked={(filters()[key] as string[]).includes(value)}
								onChange={() => setFilters(toggle(filters(), key, value))}
							/>
							{value}
						</label>
					)}
				</For>
			</fieldset>
		);
	};
	const FilterPanel = () => (
		<>
			<header>
				<div class="filter-title">
					<h2 id="filters-title">Filters</h2>
					<Show when={count() > 0}>
						<span class="pill-count" role="status" aria-label="Active filters">
							{count()}
						</span>
					</Show>
				</div>
				<button
					type="button"
					class="clear-filters"
					onClick={() => setFilters({ ...emptyFilters(), sort: filters().sort })}
				>
					Clear all
				</button>
				<Show when={!desktopFilters()}>
					<button
						type="button"
						class="close-filters"
						onClick={closeFilters}
						aria-label="Close filters"
					>
						<X size={18} />
					</button>
				</Show>
			</header>
			<div class="filter-tabs" role="tablist" aria-label="Filter categories">
				<For each={["Jobs", "Qualifications", "Employers"]}>
					{(tab) => (
						<button
							type="button"
							role="tab"
							aria-selected={filterTab() === tab ? "true" : "false"}
							onClick={() => setFilterTab(tab)}
						>
							{tab}
						</button>
					)}
				</For>
			</div>
			<div class="filter-options">
				<Show when={filterTab() === "Employers"}>
					<section class="filter-group">
						<h3>Employer</h3>
						<label>
							<input
								type="checkbox"
								checked={filters().followedOnly}
								onChange={(event) =>
									setFilters({ ...filters(), followedOnly: event.currentTarget.checked })
								}
							/>
							Followed employers only
						</label>
						<For each={employerFacets}>{(facet) => <FilterFacet facet={facet} />}</For>
					</section>
					<section class="filter-group">
						<h3>Employer location</h3>
						<label class="headquarters-field">
							Headquarters location
							<select
								class="text-input"
								value={filters().headquarters}
								onChange={(event) =>
									setFilters({ ...filters(), headquarters: event.currentTarget.value })
								}
							>
								<option value="">Any location</option>
								<For each={headquarters}>
									{(location) => (
										<option value={location.zip}>
											{location.city}, {location.state}
										</option>
									)}
								</For>
							</select>
						</label>
					</section>
				</Show>
				<Show when={filterTab() === "Jobs"}>
					<section class="filter-group">
						<h3>Job location</h3>
						<label for="job-location">City, state, or ZIP</label>
						<input
							id="job-location"
							class="text-input"
							value={filters().location}
							onInput={(e) =>
								setFilters({
									...filters(),
									location: e.currentTarget.value,
								})
							}
							placeholder="City, state, or ZIP"
						/>
						<label>
							Radius: {filters().radius} miles
							<input
								type="range"
								min="5"
								max="250"
								value={filters().radius}
								onInput={(e) =>
									setFilters({
										...filters(),
										radius: Number(e.currentTarget.value),
									})
								}
							/>
						</label>
					</section>
					<For
						each={jobFacets.filter(([key]) =>
							["employmentType", "jobType", "arrangement"].includes(key),
						)}
					>
						{(facet) => (
							<section class="filter-group">
								<FilterFacet facet={facet} />
							</section>
						)}
					</For>
				</Show>
				<Show when={filterTab() === "Qualifications"}>
					<For
						each={jobFacets.filter(([key]) =>
							["majors", "degreeLevels", "authorization"].includes(key),
						)}
					>
						{(facet) => (
							<section class="filter-group">
								<FilterFacet facet={facet} />
							</section>
						)}
					</For>
					<section class="filter-group">
						<h3>Qualifications</h3>
						<label>
							<input
								type="checkbox"
								checked={filters().noExperience}
								onChange={(e) =>
									setFilters({
										...filters(),
										noExperience: e.currentTarget.checked,
									})
								}
							/>
							No experience required
						</label>
						<label>
							<input
								type="checkbox"
								checked={filters().under10}
								onChange={(e) =>
									setFilters({
										...filters(),
										under10: e.currentTarget.checked,
									})
								}
							/>
							Under 10 applicants
						</label>
						<label>
							<input
								type="checkbox"
								checked={filters().visaSponsorship}
								onChange={(e) =>
									setFilters({
										...filters(),
										visaSponsorship: e.currentTarget.checked,
									})
								}
							/>
							Open to US visa sponsorship
						</label>
					</section>
				</Show>
			</div>
		</>
	);
	return (
		<div class="app">
			<aside class="rail" aria-label="Handshake sidebar">
				<div class="brand" aria-hidden="true">
					H
				</div>
				<For each={railGroups}>
					{(group) => (
						// biome-ignore lint/a11y/noRedundantRoles: Safari can drop the list role when list-style is none.
						<ul class="rail-group" role="list">
							<For each={group}>
								{(item) => (
									<li>
										<button
											type="button"
											class="rail-item"
											aria-pressed={activeRailItem() === item.label ? "true" : "false"}
											title={item.label}
											onClick={() => setActiveRailItem(item.label)}
										>
											<item.icon size={18} aria-hidden="true" />
											<span class="rail-label">{item.label}</span>
										</button>
									</li>
								)}
							</For>
						</ul>
					)}
				</For>
			</aside>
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
					<button type="button" onClick={() => shortcut("experience")}>
						🌱 No experience required
					</button>
					<button type="button" onClick={() => shortcut("applicants")}>
						🤫 Under 10 applicants
					</button>
					<button type="button" onClick={() => shortcut("summer")}>
						☀️ Summer 2027 Internships
					</button>
					<button type="button" onClick={() => shortcut("campus")}>
						🏢 On campus
					</button>
					<button type="button" onClick={() => shortcut("ai")}>
						🟢 AI Training
					</button>
					<button type="button" onClick={() => shortcut("visa")}>
						🌎 US visa sponsorship
					</button>
				</section>
				<section class="content">
					<div class="list">
						<div class="list-head">
							<span>{results().length} jobs found</span>
							<label>
								Sort by{" "}
								<select
									value={filters().sort}
									onChange={(event) => {
										const sort = event.currentTarget.value as FilterState["sort"];
										setFilters({ ...filters(), sort });
									}}
								>
									<option value="relevance">Most relevant</option>
									<option value="deadlineAsc">Deadline soonest</option>
									<option value="deadlineDesc">Deadline latest</option>
									<option value="postedDesc">Newest</option>
									<option value="postedAsc">Oldest</option>
								</select>
							</label>
						</div>
						<For each={results()}>
							{(job) => (
								<div class="job-row">
									<button
										type="button"
										class={["job", { chosen: selected().id === job.id }]}
										onClick={() => setSelected(job)}
									>
										<div class="job-logo">{getEmployerForJob(job).name.slice(0, 2)}</div>
										<div>
											<b>{getEmployerForJob(job).name}</b>
											<h3>{job.title}</h3>
											<div>
												{job.paid === true && job.payAmount
													? `$${job.payAmount[0]}–${job.payAmount[1]}/${job.payUnit}`
													: job.paid === false
														? "Unpaid"
														: "Compensation undisclosed"}{" "}
												· {job.jobType}
											</div>
											<small>
												{job.locations.length
													? job.locations.map((l) => `${l.city}, ${l.state}`).join(" · ")
													: "Remote"}{" "}
												· {job.applicantCount} applicants
											</small>
										</div>
										<Bookmark size={16} />
									</button>
									<FollowButton employerId={job.employerId} mobile />
								</div>
							)}
						</For>
						<Show when={!results().length}>
							<div class="empty">
								No jobs match these filters.
								<button type="button" onClick={clear}>
									Clear all filters
								</button>
							</div>
						</Show>
					</div>
					<article class="detail">
						<div class="detail-top">
							<div class="detail-logo">{getEmployerForJob(selected()).name.slice(0, 1)}</div>
							<div>
								<div class="detail-employer">
									<b>{getEmployerForJob(selected()).name}</b>
									<FollowButton employerId={selected().employerId} />
								</div>
								<div>{getEmployerForJob(selected()).industry}</div>
							</div>
						</div>
						<h1>{selected().title}</h1>
						<p class="muted">
							Posted {selected().postedAt} · Apply by {selected().deadline}
						</p>
						<div class="detail-actions">
							<button type="button">♡ Save</button>
							<button type="button" class="apply">
								↗ Apply externally
							</button>
						</div>
						<hr />
						<h2>At a glance</h2>
						<p>
							<strong>
								{selected().payAmount
									? `$${selected().payAmount[0]}–${selected().payAmount[1]}/${selected().payUnit}`
									: "Compensation undisclosed"}
							</strong>
						</p>
						<p>
							<MapPin size={18} /> {selected().workArrangement} ·{" "}
							{selected().locations.length
								? selected()
										.locations.map((l) => `${l.city}, ${l.state}`)
										.join(", ")
								: "Remote"}
						</p>
						<p>
							<BriefcaseBusiness size={18} /> {selected().jobType} · {selected().employmentType}
						</p>
						<p>{selected().authorization}</p>
						<hr />
						<h2>Job description</h2>
						<p>{selected().description}</p>
					</article>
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
									<FilterPanel />
								</div>
							</dialog>
						}
					>
						<aside class="filters filter-column" aria-labelledby="filters-title">
							<FilterPanel />
						</aside>
					</Show>
				</section>
			</main>
		</div>
	);
}
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
render(() => <App />, root);
