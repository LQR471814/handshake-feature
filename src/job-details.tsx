import { BriefcaseBusiness, MapPin } from "@lucide/solid";
import { Show } from "solid-js";
import { FollowButton } from "./follow-button";
import type { JobListing } from "./models";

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
					<article class="detail">
						<div class="detail-top">
							<div class="detail-logo">{employer().name.slice(0, 1)}</div>
							<div>
								<div class="detail-employer">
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
						<h1>{job().title}</h1>
						<p class="muted">
							Posted {job().postedAt} · Apply by {job().deadline}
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
					</article>
				);
			}}
		</Show>
	);
}
