export function FollowButton(props: {
	employerName: string;
	following: boolean;
	onToggle: () => void;
	mobile?: boolean;
}) {
	return (
		<button
			type="button"
			class={["follow-button", { "mobile-follow": props.mobile }]}
			aria-label={`Follow ${props.employerName}`}
			aria-pressed={props.following ? "true" : "false"}
			onClick={props.onToggle}
		>
			{props.following ? "Following" : "Follow"}
		</button>
	);
}
