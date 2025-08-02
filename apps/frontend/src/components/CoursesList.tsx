/* ---------- UI ---------- */
import { Typography } from "@course/ui";

/* ---------- Hooks ---------- */
import { useAppContext } from "../contexts/AppContext";
import { Link } from "react-router";

/* ---------- JSX ---------- */
/**
 * @description
 * CoursesList component displays a list of courses.
 * It retrieves the courses from the AppContext and maps over them to render individual Course components.
 * Each course displays its title, thumbnail image, and a tag.
 *
 * @returns JSX for the list of courses.
 */
export function CoursesList() {
	/* ---------- Hooks ---------- */
	const { app } = useAppContext();

	return (
		<div className="grid md:grid-cols-3 gap-4 grid-cols-2">
			{app.courses.items.map((course) => (
				<Course
					key={course.id}
					slug={course.slug}
					title={course.title}
					image={course.thumbnail}
					tag={course.tags[0].name}
				/>
			))}
		</div>
	);
}

function Course({ slug, title, image, tag }: CourseProps) {
	return (
		<Link className="flex items-center gap-2.5" to={`/courses/${slug}`}>
			<img
				src={image}
				alt={title}
				className="size-16 rounded-lg overflow-hidden"
			/>

			<div className="flex flex-col gap-1 w-[110px]">
				<Typography.Heading className="text-sm md:text-sm flex-1">
					{title}
				</Typography.Heading>

				<Typography.Heading className="text-xs md:text-xs flex-1 text-[#A1A1A1]">
					{tag}
				</Typography.Heading>
			</div>
		</Link>
	);
}

interface CourseProps {
	slug: string;
	title: string;
	image: string;
	tag: string;
}
