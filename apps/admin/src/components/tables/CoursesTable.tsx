/* ---------- External ---------- */
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useNavigate } from "react-router";

/* ---------- UI ---------- */
import { Button, Table, Typography } from "@course/ui";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- Helpers ---------- */
import { formatDate } from "@course/helpers";

/* ---------- Hooks ---------- */
import { useCloseOnOutsideClick } from "../../hooks/close-on-outside-click";

/* ---------- Contexts ---------- */
import { useAppContext } from "../../contexts/AppContext";

/* ---------- Components ---------- */
import { CreateCourseDialog } from "../dialogs/CreateCourse";

const itemsPerPage = 10;

/**
 * @description
 * This component displays a table of courses with pagination and actions.
 * It allows users to create new courses, view course details, and manage course statuses (publish, draft, archive).
 * The courses are fetched from the app context and displayed in a paginated
 *
 * @returns JSX for the CoursesTable component.
 */
export function CoursesTable() {
	/* ---------- Hooks ---------- */
	const { app } = useAppContext();

	/* ---------- States ---------- */
	const [page, setPage] = useState(1);
	const [createDialogOpen, setCreateDialogOpen] = useState(false);

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (page === 1) return;

		app.courses.paginate(page);
	}, [page, app.courses.paginate]);

	return (
		<div className="flex flex-col gap-2 max-w-4xl mx-auto w-full">
			<header className="flex items-center justify-between">
				<Typography.Heading className="font-medium text-[1.5rem] md:text-[1.5rem]">
					Courses
				</Typography.Heading>

				<Button
					bg="magenta"
					className="font-medium text-sm"
					onClick={() => {
						setCreateDialogOpen(true);
					}}
				>
					New Course
				</Button>
			</header>

			<Table.Wrapper columns={["Name", "Status", "Created At", "Actions"]}>
				{app.courses.items
					.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
					.slice((page - 1) * itemsPerPage, page * itemsPerPage)
					.map((course) => (
						<Row
							key={course.id}
							data={[
								<CourseName data={course} />,
								<CourseStatus status={course.status} />,
								formatDate(course.createdAt),
							]}
							slug={course.slug}
							status={course.status}
							onArchive={async () => {
								await app.sdk.courses.archiveCourse({ slug: course.slug });
								app.courses.remove(course.id);
							}}
							onPublish={async () => {
								await app.sdk.courses.publishCourse({
									slug: course.slug,
									status: "published",
								});

								app.courses.update({ ...course, status: "published" });
							}}
							onDraft={async () => {
								await app.sdk.courses.publishCourse({
									slug: course.slug,
									status: "draft",
								});

								app.courses.update({ ...course, status: "draft" });
							}}
						/>
					))}
			</Table.Wrapper>

			<Table.Pagination
				current={page}
				total={app.users.total}
				onPaginate={setPage}
			/>

			<CreateCourseDialog
				open={createDialogOpen}
				setOpen={setCreateDialogOpen}
				onCreate={async (course) => {
					const { course: c } = await app.sdk.courses.createCourse({
						...course,
					});

					app.courses.add(c);
				}}
			/>
		</div>
	);
}

/**
 * @description
 * This component displays the course name and thumbnail.
 */
function CourseName({ data }: CourseDataProps) {
	return (
		<div className="flex items-center gap-2">
			<img
				height={40}
				width={40}
				src={data.thumbnail}
				alt={data.title}
				className="rounded-full object-cover"
			/>

			<div className="flex flex-col">
				<Typography.Paragraph className="text-sm font-medium">
					{data.title}
				</Typography.Paragraph>

				<Typography.Paragraph className="text-xs opacity-60 capitalize">
					{data.technology} - {data.tags.map((tag) => tag.name).join(", ")}
				</Typography.Paragraph>
			</div>
		</div>
	);
}

function CourseStatus({ status }: { status: Models.Course["status"] }) {
	return (
		<span
			className={twMerge(
				"inline-block px-2 py-1 rounded-full text-xs font-medium",
				status === "published"
					? "bg-green-100 text-green-800"
					: status === "draft"
						? "bg-yellow-100 text-yellow-800"
						: "bg-red-100 text-red-800",
			)}
		>
			{status.charAt(0).toUpperCase() + status.slice(1)}
		</span>
	);
}

/**
 * @description
 * This component represents a row in the table, displaying course data and providing
 * actions.
 */
function Row({ data, status, onArchive, onPublish, onDraft, slug }: RowProps) {
	const [showActions, setShowActions] = useState(false);
	const ref = useCloseOnOutsideClick(() => setShowActions(false));

	return (
		<Table.Row>
			{data.map((cell, i) => (
				<Table.Cell key={i}>{cell}</Table.Cell>
			))}
			<Table.Cell>
				<div className="relative block w-fit" ref={ref}>
					<Button
						bg="black"
						className="block p-2 size-10 rounded-full"
						onClick={() => setShowActions(!showActions)}
					>
						⋮
					</Button>

					<RowActions
						showing={showActions}
						status={status}
						onArchive={onArchive}
						onPublish={onPublish}
						onDraft={onDraft}
						slug={slug}
					/>
				</div>
			</Table.Cell>
		</Table.Row>
	);
}

/**
 * @description
 * This component displays the actions available for a row in the table.
 */
function RowActions({
	showing,
	status,
	onPublish,
	onArchive,
	onDraft,
	slug,
}: RowActionsProps) {
	const go = useNavigate();
	return (
		<div
			className={twMerge(
				"absolute right-0",
				"py-2",
				"w-32",
				"shadow-lg rounded-xl border",
				"bg-white",
				"text-sm text-gray-700 hidden",
				showing && "block z-10",
			)}
		>
			<button
				type="button"
				className="block w-full text-left px-4 py-2 hover:bg-gray-100"
				onClick={() => go(`/courses/${slug}`)}
			>
				Details
			</button>

			{status === "draft" && (
				<button
					type="button"
					className="block w-full text-left px-4 py-2 hover:bg-gray-100"
					onClick={onPublish}
				>
					Publish
				</button>
			)}

			{status === "published" && (
				<button
					type="button"
					className="block w-full text-left px-4 py-2 hover:bg-gray-100"
					onClick={onDraft}
				>
					Draft
				</button>
			)}

			<button
				type="button"
				className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
				onClick={onArchive}
			>
				Delete
			</button>
		</div>
	);
}

interface CourseDataProps {
	data: Pick<Models.Course, "title" | "thumbnail" | "technology"> & {
		tags: Array<Models.CourseTag & Models.Tag>;
	};
}

interface RowProps {
	data: Array<string | React.ReactNode>;
	status: Models.Course["status"];
	slug: Models.Course["slug"];
	onArchive: () => void;
	onPublish: () => void;
	onDraft: () => void;
}

interface RowActionsProps {
	showing: boolean;
	status: Models.Course["status"];
	slug: Models.Course["slug"];
	onArchive: () => void;
	onPublish: () => void;
	onDraft: () => void;
}
