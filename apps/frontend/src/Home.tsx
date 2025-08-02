/* ---------- UI ---------- */
import { Divider, Typography } from "@course/ui";

/* ---------- Components ---------- */
import { AuthenticatedUser } from "./components/AuthenticatedUser";
import { CoursesList } from "./components/CoursesList";

/**
 * @description
 * Home page component.
 * It displays the heading, authenticated user information, and a list of courses.
 *
 * @returns JSX for the application home page component.
 */
export function Home() {
	return (
		<main className="px-3 pb-8 h-screen flex flex-col bg-[#0b0809] text-white overflow-auto">
			<Heading />

			<div className="flex items-center justify-between max-w-[616px] mx-auto mt-8">
				<AuthenticatedUser />
			</div>

			<Divider className="mx-auto my-8 px-8 max-w-[616px] w-full" />

			<div className="flex flex-col items-start gap-4 mx-auto mt-8 max-w-[616px] w-full">
				<Typography.Heading className="text-center text-[#A1A1A1] text-md md:text-md">
					Courses
				</Typography.Heading>

				<CoursesList />
			</div>
		</main>
	);
}

/**
 * @description
 * Heading component for the home page.
 * It displays the main title and a brief description of the platform.
 *
 * @returns JSX for the Heading component.
 */
function Heading() {
	return (
		<div className="flex flex-col gap-8 mt-24">
			<Typography.Heading className="text-center">
				Building better
				<br />
				<span>
					software for <span className="text-accent">almost free</span>
				</span>
			</Typography.Heading>

			<Typography.Paragraph className="text-center">
				Learn Software Development for only up to US$5,00 per course enrollment.
				<div className="md:h-0 h-4" />
				Pay once, get lifetime access to all course videos and future updates.
			</Typography.Paragraph>
		</div>
	);
}
