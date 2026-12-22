import { Bookmark } from "@lucide/solid";
import { Show } from "solid-js";
import { FollowButton } from "~/components/follow-button";
import { insetFocus, interactive, logo } from "~/components/ui";
import type { FilterState, JobListing } from "~/domain/models";
import { VirtualList } from "~/lib/virtual-list";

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
		<div class="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-r border-line">
			<div class="flex min-h-panel-heading items-center justify-between gap-2 border-b border-line px-(--main-inset) py-2 text-muted">
				<span>{props.results.length} jobs found</span>
				<label>
					Sort by{" "}
					<select
						class="rounded-lg border border-line px-2 py-1"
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
			<Show
				when={props.results.length}
				fallback={
					<div class="overflow-auto px-(--main-inset) py-4 motion-safe:animate-reveal">
						No jobs match these filters.
						<button
							type="button"
							class="ms-2 rounded border border-line px-1"
							onClick={props.onClear}
						>
							Clear all filters
						</button>
					</div>
				}
			>
				<VirtualList class="overflow-auto" each={props.results} estimateHeight={132} overscan={8}>
					{(listing) => {
						const { job, employer } = listing as JobListing;
						return (
							<div class="border-b border-line">
								<button
									type="button"
									data-testid="job-result"
									class={`flex w-full gap-3 bg-white px-(--main-inset) py-4 text-left aria-pressed:bg-selected mobile:pt-3 mobile:pb-2 ${interactive} ${insetFocus}`}
									aria-pressed={props.selectedJobId === job.id ? "true" : "false"}
									onClick={() => props.onSelect(job.id)}
								>
									<div class={`${logo} size-11.25`}>{employer.name.slice(0, 2)}</div>
									<div>
										<b>{employer.name}</b>
										<h3 class="mt-1 mb-2 text-panel font-bold">{job.title}</h3>
										<div>
											{job.paid === true && job.payAmount
												? `$${job.payAmount[0]}–${job.payAmount[1]}/${job.payUnit}`
												: job.paid === false
													? "Unpaid"
													: "Compensation undisclosed"}{" "}
											· {job.jobType}
										</div>
										<small class="mt-2 block text-muted">
											{job.locations.length
												? job.locations.map((l) => `${l.city}, ${l.state}`).join(" · ")
												: "Remote"}{" "}
											· {job.applicantCount} applicants
										</small>
									</div>
									<Bookmark size={16} class="ml-auto shrink-0" />
								</button>
								<FollowButton
									employerName={employer.name}
									following={props.followedEmployerIds.has(employer.id)}
									onToggle={() => props.onToggleFollow(employer.id)}
									mobile
								/>
							</div>
						);
					}}
				</VirtualList>
			</Show>
		</div>
	);
}
