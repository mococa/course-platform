/* ---------- External ---------- */
import { useEffect, useState } from "react";
import { useParams } from "react-router";

/* ---------- UI ---------- */
import { Assets, Button, Divider, Typography } from "@course/ui";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- Components ---------- */
import { WatchVideoDialog } from "./components/dialogs/WatchVideo";
import { PaymentDialog } from "./components/dialogs/Payment";

/* ---------- Hooks ---------- */
import { useAppContext } from "./contexts/AppContext";

/**
 * @description
 * Course Page component that displays course details, videos, and allows users to watch videos or enroll in the course.
 * It fetches the course data based on the slug from the URL parameters and displays the course information.
 * If the user is enrolled in the course, it shows the list of videos available for the course.
 * If the user is not enrolled, it shows an option to enroll in the course.
 *
 * @returns JSX for the Course page component.
 */
export function Course() {
	/* ---------- States ---------- */
	const [videos, setVideos] = useState<Models.Video[]>([]);
	const [video, setVideo] = useState<Models.Video | null>(null);

	/* ---------- Hooks ---------- */
	const { slug } = useParams<{ slug: string }>();
	const { app } = useAppContext();

	/* ---------- Constants ---------- */
	const course = app.courses.items.find((course) => course.slug === slug);

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (!course) return;

		if (!app.enrollments.includes(course.id)) {
			return;
		}

		app.sdk.courses.listVideos({ slug: course.slug }).then(({ videos }) => {
			setVideos(videos);
		});
	}, [app.enrollments, course, app.sdk.courses.listVideos]);

	if (app.courses.loading.get(1)) {
		return (
			<main className="px-3 h-screen flex flex-col bg-[#0b0809] text-white">
				<p className="text-center">Loading...</p>
			</main>
		);
	}

	if (!course) {
		return (
			<main className="px-3 h-screen flex flex-col bg-[#0b0809] text-white">
				<p className="text-center text-red-500">Course not found</p>
			</main>
		);
	}

	return (
		<main className="px-3 pb-8 h-screen flex flex-col bg-[#0b0809] text-white overflow-auto">
			<Heading
				title={course.title}
				description={course.description}
				image={course.thumbnail}
				technology={course.technology}
				tags={course.tags.map((tag) => tag.name)}
			/>

			{app.enrollments.includes(course.id) ? (
				<EnrolledView
					videos={videos}
					onClick={(videoId) => {
						setVideo(videos.find(({ id }) => id === videoId) ?? null);
					}}
				/>
			) : (
				<UnenrolledView course={course} />
			)}
			{video && (
				<WatchVideoDialog
					video={video}
					onClose={() => setVideo(null)}
					open
					sdk={app.sdk}
				/>
			)}
		</main>
	);
}

function EnrolledView({
	videos,
	onClick,
}: { videos: Models.Video[]; onClick: (videoId: Models.Video["id"]) => void }) {
	return (
		<div className="flex flex-col items-start gap-4 w-full max-w-[1080px] mx-auto mt-8 pt-8">
			<Divider className="w-full mb-4" />

			<Typography.Heading className="text-center text-[#A1A1A1] text-md md:text-md">
				Videos
			</Typography.Heading>

			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
				{videos.map((video) => (
					<div
						key={video.id}
						className="flex flex-col gap-2 p-4 bg-black border border-[#2a2627] rounded-lg h-[22rem] cursor-pointer"
						onClick={() => onClick(video.id)}
					>
						<img
							src={video.thumbnail}
							alt={video.title}
							className="rounded-lg mb-2"
						/>

						<Typography.Heading className="text-sm md:text-sm">
							{video.title}
						</Typography.Heading>

						<Typography.Paragraph className="text-xs text-gray-400 text-ellipsis line-clamp-2">
							{video.description}
						</Typography.Paragraph>
					</div>
				))}
			</div>
		</div>
	);
}

function UnenrolledView({ course }: { course: Models.Course }) {
	const [open, setOpen] = useState(false);
	const { app } = useAppContext();

	return (
		<div className="flex items-center gap-6 max-w-[616px] mx-auto mt-8">
			<Button className="flex items-center gap-2">
				Peek demo <Assets.Eye size={18} />
			</Button>

			<Button
				bg="magenta"
				title={!app.user ? "Sign-in to buy" : "Buy course"}
				disabled={!app.user}
				onClick={() => app.user && setOpen(true)}
			>
				{!app.user ? "Sign-in to buy" : "Buy course"} -{" "}
				{(course.price / 100).toLocaleString(undefined, {
					currency: "USD",
					style: "currency",
				})}
			</Button>

			<PaymentDialog
				courseId={course.id}
				onClose={() => setOpen(false)}
				open={open}
				sdk={app.sdk}
			/>
		</div>
	);
}

function Heading({
	title,
	description,
	image,
	technology,
	tags,
}: {
	title: string;
	description: string;
	image: string;
	technology: string;
	tags: string[];
}) {
	return (
		<div className="flex flex-col gap-8 mt-24 max-w-[616px] mx-auto w-full">
			<div className="flex sm:flex-col gap-3 items-center self-center">
				<img
					className="size-16 overflow-hidden rounded-xl"
					src={image}
					alt={title}
				/>

				<div className="flex items-center gap-1 font-medium">
					<Typography.Paragraph className="capitalize">
						{technology}
					</Typography.Paragraph>

					{tags.map((tag) => (
						<Typography.Paragraph key={tag} className="text-[1rem] opacity-50">
							• {tag}
						</Typography.Paragraph>
					))}
				</div>
			</div>

			<Typography.Heading className="text-center font-inter text-[1.25rem] sm:text-[2rem]">
				{title}
			</Typography.Heading>

			<Typography.Paragraph className="text-justify sm:text-center text-balance whitespace-pre-line">
				{description}
			</Typography.Paragraph>
		</div>
	);
}
