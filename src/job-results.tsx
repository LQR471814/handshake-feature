import { Bookmark } from "@lucide/solid";
import { For, Show } from "solid-js";
import { FollowButton } from "./follow-button";
import type { FilterState, JobListing } from "./models";

export function JobResults(props: {
	results: readonly JobListing[];
	selectedJobId?: string;
	sort: FilterState["sort"];
	followedEmployerIds: ReadonlySet<string>;
	onSort: (sort: FilterState["sort"]) => void;
	onSelect: (id: string) => void;
	onToggleFollow: (id: string) => void;
	onClear: () => void;
}) {
	return (
		<div class="list">
			<div class="list-head">
				<span>{props.results.length} jobs found</span>
				<label>
					Sort by{" "}
					<select
						value={props.sort}
						onChange={(event) => {
							const sort = event.currentTarget.value as FilterState["sort"];
							props.onSort(sort);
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
			<For each={props.results}>
				{({ job, employer }) => (
					<div class="job-row">
						<button
							type="button"
							class={["job", { chosen: props.selectedJobId === job.id }]}
							onClick={() => props.onSelect(job.id)}
						>
							<div class="job-logo">{employer.name.slice(0, 2)}</div>
							<div>
								<b>{employer.name}</b>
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
						<FollowButton
							employerName={employer.name}
							following={props.followedEmployerIds.has(employer.id)}
							onToggle={() => props.onToggleFollow(employer.id)}
							mobile
						/>
					</div>
				)}
			</For>
			<Show when={!props.results.length}>
				<div class="empty">
					No jobs match these filters.
					<button type="button" onClick={props.onClear}>
						Clear all filters
					</button>
				</div>
			</Show>
		</div>
	);
}
