import {
	BriefcaseBusiness,
	Building2,
	CalendarDays,
	Compass,
	GraduationCap,
	MailOpen,
	PanelsTopLeft,
	Rocket,
	Sparkles,
	UsersRound,
} from "@lucide/solid";
import { createSignal, For } from "solid-js";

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
export function Sidebar() {
	const [activeRailItem, setActiveRailItem] = createSignal("Jobs");
	return (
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
	);
}
