/* ---------- Models ---------- */
import type { Enums } from "@course/models";

/* ---------- UI ---------- */
import { Assets, Button, Typography } from "@course/ui";

/**
 * @description
 * OAuth component for user authentication.
 * Displays buttons for Google, GitHub, and Discord login.
 * When a button is clicked, it calls the `onClick` function with the respective provider.
 *
 * @returns JSX for the OAuth login buttons.
 */
export function OAuth({ onClick }: OAuthProps) {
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
export function LoggedInUser({ name, picture, onLogout }: LoggedInUserProps) {
	return (
		<div className="flex flex-col items-center gap-5 ml-auto md:w-auto w-full">
			<Button
				onClick={onLogout}
				className="flex items-center gap-2 md:w-auto w-full"
			>
				<img
					height={40}
					width={40}
					src={picture}
					alt={name}
					className="rounded-xl"
				/>

				<Typography.Heading className="text-sm md:text-sm">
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
