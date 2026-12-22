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
import { insetFocus } from "~/components/ui";

const railGroup =
	"relative not-first:mt-3 not-first:pt-3 not-first:before:absolute not-first:before:inset-x-2 not-first:before:top-0 not-first:before:border-t not-first:before:border-line";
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
		<aside
			class="flex w-54 shrink-0 flex-col overflow-auto border-r border-line bg-rail px-2 py-4 compact:w-38.25 mobile:w-11 mobile:px-1 mobile:py-2"
			aria-label="Handshake sidebar"
		>
			<div
				class="mx-1 mb-4 grid size-7.75 shrink-0 place-items-center rounded-brand bg-brand text-2xl leading-none font-extrabold mobile:mx-auto"
				aria-hidden="true"
			>
				H
			</div>
			<For each={railGroups}>
				{(group) => (
					// biome-ignore lint/a11y/noRedundantRoles: Safari can drop the list role when list-style is none.
					<ul class={railGroup} role="list">
						<For each={group}>
							{(item) => (
								<li>
									<button
										type="button"
										class={`flex min-h-9 w-full items-center gap-3 rounded-control px-3 py-2 text-start [&>svg]:shrink-0 aria-pressed:bg-highlight aria-pressed:font-bold aria-pressed:shadow-[inset_2px_0_#58724f] aria-[pressed=false]:hover:bg-hover motion-safe:transition-colors motion-safe:duration-150 mobile:justify-center mobile:px-2 ${insetFocus}`}
										aria-pressed={activeRailItem() === item.label ? "true" : "false"}
										title={item.label}
										onClick={() => setActiveRailItem(item.label)}
									>
										<item.icon size={18} aria-hidden="true" />
										<span class="mobile:sr-only">{item.label}</span>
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
