import { BriefcaseBusiness, MapPin } from "@lucide/solid";
import { Show } from "solid-js";
import { FollowButton } from "~/components/follow-button";
import { control, interactive, logo, primaryButton } from "~/components/ui";
import type { JobListing } from "~/domain/models";

export function JobDetails(props: {
	listing?: JobListing;
	followedEmployerIds: ReadonlySet<string>;
	onToggleFollow: (id: string) => void;
	followError: boolean;
}) {
	return (
		<Show when={props.listing}>
			{(listing) => {
				const job = () => listing().job;
				const employer = () => listing().employer;
				const pay = () => {
					const { payAmount, payUnit } = job();
					return payAmount
						? `$${payAmount[0]}–${payAmount[1]}/${payUnit}`
						: "Compensation undisclosed";
				};
				return (
					<article class="max-w-191.25 overflow-auto px-6 py-8 mobile:hidden">
						<div data-testid="detail-body" class="detail-prose motion-safe:animate-reveal">
							<div class="flex gap-4">
								<div class={`${logo} size-14.75 text-[1.875rem]`}>
									{employer().name.slice(0, 1)}
								</div>
								<div>
									<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
										<b>{employer().name}</b>
										<FollowButton
											following={props.followedEmployerIds.has(employer().id)}
											onToggle={() => props.onToggleFollow(employer().id)}
											employerName={employer().name}
										/>
									</div>
									<div>{employer().industry}</div>
								</div>
							</div>
							<h1 class="mt-5 mb-2 text-[1.75rem] font-bold">{job().title}</h1>
							<p class="text-muted">
								Posted {job().postedAt} · Apply by {job().deadline}
							</p>
							<div class="mt-5 flex flex-wrap gap-2">
								<button type="button" class={`${control} ${interactive}`}>
									♡ Save
								</button>
								<button type="button" class={primaryButton}>
									↗ Apply externally
								</button>
							</div>
							<hr />
							<h2>At a glance</h2>
							<p>
								<strong>{pay()}</strong>
							</p>
							<p>
								<MapPin size={18} /> {job().workArrangement} ·{" "}
								{job().locations.length
									? job()
											.locations.map((l) => `${l.city}, ${l.state}`)
											.join(", ")
									: "Remote"}
							</p>
							<p>
								<BriefcaseBusiness size={18} /> {job().jobType} · {job().employmentType}
							</p>
							<p>{job().authorization}</p>
							<hr />
							<h2>Job description</h2>
							<p>{job().description}</p>
							<Show when={props.followError}>
								<p role="alert">Unable to save this follow change.</p>
							</Show>
						</div>
					</article>
				);
			}}
		</Show>
	);
}
