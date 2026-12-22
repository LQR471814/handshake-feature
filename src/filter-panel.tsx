import { X } from "@lucide/solid";
import { createMemo, For, Show } from "solid-js";
import {
	type Employer,
	emptyFilters,
	type FilterState,
	jobTypes,
	majors,
	workAuthorizations,
} from "./models";

const filterTabs = ["Jobs", "Qualifications", "Employers"] as const;
export type FilterTab = (typeof filterTabs)[number];

type FacetKey = {
	[Key in keyof FilterState]: FilterState[Key] extends string[] ? Key : never;
}[keyof FilterState];
type Facet = [FacetKey, string, readonly string[]];
const jobFacets: Facet[] = [
	["employmentType", "Employment type", ["Full-time", "Part-time"]],
	["jobType", "Job type", jobTypes],
	["arrangement", "Work arrangement", ["On-site", "Remote", "Hybrid"]],
	["majors", "Majors", majors],
	["degreeLevels", "Degree level", ["Any degree", "Bachelor’s", "Master’s"]],
	["authorization", "US work authorization", workAuthorizations],
];
const toggle = (f: FilterState, key: FacetKey, value: string): FilterState => {
	const current: readonly string[] = f[key];
	const next = current.includes(value) ? current.filter((x) => x !== value) : [...current, value];
	return { ...f, [key]: next };
};
const FilterFacet = (props: {
	facet: Facet;
	selected: readonly string[];
	onToggle: (key: FacetKey, value: string) => void;
}) => {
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
							checked={props.selected.includes(value)}
							onChange={() => props.onToggle(key, value)}
						/>
						{value}
					</label>
				)}
			</For>
		</fieldset>
	);
};
export function FilterPanel(props: {
	filters: FilterState;
	employers: readonly Employer[];
	tab: FilterTab;
	count: number;
	onTabChange: (tab: FilterTab) => void;
	onChange: (filters: FilterState) => void;
	onClose?: () => void;
}) {
	const employerFacets = createMemo<Facet[]>(() => [
		[
			"employeeRange",
			"Company size",
			[...new Set(props.employers.map((employer) => employer.employeeRange))],
		],
		[
			"industry",
			"Industry",
			[...new Set(props.employers.map((employer) => employer.industry))].sort(),
		],
		[
			"organizationType",
			"Organization type",
			[...new Set(props.employers.map((employer) => employer.organizationType))].sort(),
		],
	]);
	const headquarters = createMemo(() =>
		[
			...new Map(
				props.employers.map(({ headquarters }) => [headquarters.zip, headquarters]),
			).values(),
		].sort((a, b) => a.city.localeCompare(b.city)),
	);

	const toggleFacet = (key: FacetKey, value: string) =>
		props.onChange(toggle(props.filters, key, value));

	return (
		<>
			<header>
				<div class="filter-title">
					<h2 id="filters-title">Filters</h2>
					<Show when={props.count > 0}>
						<span class="pill-count" role="status" aria-label="Active filters">
							{props.count}
						</span>
					</Show>
				</div>
				<button
					type="button"
					class="clear-filters"
					onClick={() => props.onChange({ ...emptyFilters(), sort: props.filters.sort })}
				>
					Clear all
				</button>
				<Show when={props.onClose}>
					<button
						type="button"
						class="close-filters"
						onClick={props.onClose}
						aria-label="Close filters"
					>
						<X size={18} />
					</button>
				</Show>
			</header>
			<div class="filter-tabs" role="tablist" aria-label="Filter categories">
				<For each={filterTabs}>
					{(tab) => (
						<button
							type="button"
							role="tab"
							aria-selected={props.tab === tab ? "true" : "false"}
							onClick={() => props.onTabChange(tab)}
						>
							{tab}
						</button>
					)}
				</For>
			</div>
			<div class="filter-options">
				<Show when={props.tab === "Employers"}>
					<section class="filter-group">
						<h3>Employer</h3>
						<label>
							<input
								type="checkbox"
								checked={props.filters.followedOnly}
								onChange={(event) =>
									props.onChange({ ...props.filters, followedOnly: event.currentTarget.checked })
								}
							/>
							Followed employers only
						</label>
						<For each={employerFacets()}>
							{(facet) => (
								<FilterFacet
									facet={facet}
									selected={props.filters[facet[0]]}
									onToggle={toggleFacet}
								/>
							)}
						</For>
					</section>
					<section class="filter-group">
						<h3>Employer location</h3>
						<label class="headquarters-field">
							Headquarters location
							<select
								class="text-input"
								value={props.filters.headquarters}
								onChange={(event) =>
									props.onChange({ ...props.filters, headquarters: event.currentTarget.value })
								}
							>
								<option value="">Any location</option>
								<For each={headquarters()}>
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
				<Show when={props.tab === "Jobs"}>
					<section class="filter-group">
						<h3>Job location</h3>
						<label for="job-location">City, state, or ZIP</label>
						<input
							id="job-location"
							class="text-input"
							value={props.filters.location}
							onInput={(e) =>
								props.onChange({
									...props.filters,
									location: e.currentTarget.value,
								})
							}
							placeholder="City, state, or ZIP"
						/>
						<label>
							Radius: {props.filters.radius} miles
							<input
								type="range"
								min="5"
								max="250"
								value={props.filters.radius}
								onInput={(e) =>
									props.onChange({
										...props.filters,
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
								<FilterFacet
									facet={facet}
									selected={props.filters[facet[0]]}
									onToggle={toggleFacet}
								/>
							</section>
						)}
					</For>
				</Show>
				<Show when={props.tab === "Qualifications"}>
					<For
						each={jobFacets.filter(([key]) =>
							["majors", "degreeLevels", "authorization"].includes(key),
						)}
					>
						{(facet) => (
							<section class="filter-group">
								<FilterFacet
									facet={facet}
									selected={props.filters[facet[0]]}
									onToggle={toggleFacet}
								/>
							</section>
						)}
					</For>
					<section class="filter-group">
						<h3>Qualifications</h3>
						<label>
							<input
								type="checkbox"
								checked={props.filters.noExperience}
								onChange={(e) =>
									props.onChange({
										...props.filters,
										noExperience: e.currentTarget.checked,
									})
								}
							/>
							No experience required
						</label>
						<label>
							<input
								type="checkbox"
								checked={props.filters.under10}
								onChange={(e) =>
									props.onChange({
										...props.filters,
										under10: e.currentTarget.checked,
									})
								}
							/>
							Under 10 applicants
						</label>
						<label>
							<input
								type="checkbox"
								checked={props.filters.visaSponsorship}
								onChange={(e) =>
									props.onChange({
										...props.filters,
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
}
