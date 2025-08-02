/* ---------- Models ---------- */
import type { Enums } from "@course/models";

/* ---------- UI ---------- */
import { Assets, Button, Typography } from "@course/ui";

/* ---------- Hooks ---------- */
import { useAppContext } from "../contexts/AppContext";

/* ---------- JSX ---------- */
/**
 * @description
 * AuthenticatedUser component handles user authentication.
 * If the user is not authenticated, it displays the OAuth component.
 * If the user is authenticated, it displays the LoggedInUser component with their name and picture,
 * along with a logout button.
 *
 * @returns JSX for the authenticated user component.
 */
export function AuthenticatedUser() {
	/* ---------- Hooks ---------- */
	const { app } = useAppContext();

	if (app.user === null) return <OAuth onClick={app.login} />;

	return (
		<LoggedInUser
			name={app.user.name}
			picture={app.user.picture}
			onLogout={app.logout}
		/>
	);
}

/**
 * @description
 * OAuth component for user authentication.
 * Displays buttons for Google, GitHub, and Discord login.
 * When a button is clicked, it calls the `onClick` function with the respective provider.
 *
 * @returns JSX for the OAuth login buttons.
 */
function OAuth({ onClick }: OAuthProps) {
	return (
		<div className="flex flex-col items-center gap-4 mx-auto">
			<Typography.Heading className="text-center text-md md:text-md">
				Connect an account to continue
			</Typography.Heading>

			<div className="flex items-centers gap-4 bg-[#111313] w-56 px-3 py-2.5 rounded-md">
				<button
					type="button"
					className="rounded-md bg-white px-4 py-2 flex items-center justify-center border border-[#252A35] flex-1"
					onClick={() => onClick("google")}
				>
					<Assets.Google />
				</button>

				<button
					type="button"
					className="rounded-md bg-black px-4 py-2 flex items-center justify-center border border-[#252A35]  flex-1"
					onClick={() => onClick("github")}
				>
					<Assets.GitHub />
				</button>

				<button
					type="button"
					className="rounded-md bg-[#5865F2] px-4 py-2 flex items-center justify-center border border-[#252A35] flex-1"
					onClick={() => onClick("discord")}
				>
					<Assets.Discord />
				</button>
			</div>
		</div>
	);
}

/**
 * @description
 * LoggedInUser component displays the user's name and picture,
 * along with a logout button.
 * When the logout button is clicked, it calls the `onLogout` function.
 *
 * @returns JSX for the logged-in user interface.
 */
function LoggedInUser({ name, picture, onLogout }: LoggedInUserProps) {
	return (
		<div className="flex flex-col items-center gap-5 mx-auto md:w-auto w-full">
			<Typography.Heading className="text-md md:text-md md:w-auto w-full md:text-center text-start">
				Welcome, {name}.
			</Typography.Heading>

			<Button
				onClick={onLogout}
				className="flex items-center gap-2 md:w-auto w-full"
			>
				<img src={picture} alt={name} className="size-12 rounded-xl" />

				<Typography.Heading className="text-md md:text-md">
					Logout
				</Typography.Heading>
			</Button>
		</div>
	);
}

/* ---------- Interfaces ---------- */
interface LoggedInUserProps {
	name: string;
	picture: string;
	onLogout: () => void;
}

interface OAuthProps {
	onClick: (provider: Enums.OAuthProvider) => void;
}
