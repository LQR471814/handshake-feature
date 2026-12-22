import { controlFrame, interactive } from "~/components/ui";

export function FollowButton(props: {
	employerName: string;
	following: boolean;
	onToggle: () => void;
	mobile?: boolean;
}) {
	return (
		<button
			type="button"
			class={[
				`${controlFrame} ${interactive} px-2 aria-pressed:border-follow-border aria-pressed:bg-selected`,
				props.mobile
					? "hidden mobile:mr-(--main-inset) mobile:mb-2 mobile:ml-auto mobile:flex mobile:min-h-control"
					: "flex min-h-8",
			]}
			aria-label={`Follow ${props.employerName}`}
			aria-pressed={props.following ? "true" : "false"}
			onClick={props.onToggle}
		>
			{props.following ? "Following" : "Follow"}
		</button>
	);
}
