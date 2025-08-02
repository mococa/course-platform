/* ---------- External ---------- */
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useParams } from "react-router";

/* ---------- UI ---------- */
import { Button, Table, Typography } from "@course/ui";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- Helpers ---------- */
import { formatDate, Paginatable } from "@course/helpers";

/* ---------- Hooks ---------- */
import { usePaginatable } from "@course/hooks";
import { useCloseOnOutsideClick } from "../../hooks/close-on-outside-click";

/* ---------- Contexts ---------- */
import { useAppContext } from "../../contexts/AppContext";

/* ---------- Dialogs ---------- */
import { CreateVideoDialog } from "../dialogs/CreateVideo";
import { UploadVideoDialog } from "../dialogs/UploadVideo";

/* ---------- Constants ---------- */
const itemsPerPage = 10;

/**
 * @description
 * This component displays a table of videos for a specific course.
 * It allows users to create new videos, upload video files, and manage video statuses (publish, draft, archive).
 * The videos are fetched from the app context and displayed in a paginated table.
 *
 * @returns JSX for the VideosTable component.
 */
export function VideosTable() {
	/* ---------- Hooks ---------- */
	const params = useParams();
	const { app } = useAppContext();
	const videos = usePaginatable<Models.Video>(() => {
		const paginatable = new Paginatable<Models.Video>(async (page) => {
			const { videos: v, pagination } = await app.sdk.courses.listAllVideos({
				slug: params.slug || "",
				page,
			});

			return { data: v, total: pagination.total };
		});

		return paginatable;
	});

	/* ---------- States ---------- */
	const [page, setPage] = useState(1);
	const [selectedVideo, setSelectedVideo] = useState<number>(-1);
	const [createDialogOpen, setCreateDialogOpen] = useState(false);
	const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

	/* ---------- Effects ---------- */
	useEffect(() => {
		videos.paginate(page);
	}, [page, videos.paginate]);

	return (
		<div className="flex flex-col gap-2 max-w-4xl mx-auto w-full">
			<header className="flex items-center justify-between">
				<Typography.Heading className="font-medium text-[1.5rem] md:text-[1.5rem]">
					Videos
				</Typography.Heading>

				<Button
					bg="magenta"
					className="font-medium text-sm"
					onClick={() => {
						setCreateDialogOpen(true);
					}}
				>
					New video
				</Button>
			</header>

			<Table.Wrapper
				columns={["Name", "Status", "Duration", "Created At", "Actions"]}
			>
				{videos.items
					.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
					.slice((page - 1) * itemsPerPage, page * itemsPerPage)
					.map((video) => (
						<Row
							key={video.id}
							data={[
								<VideoName data={video} />,
								<VideoStatus status={video.status} />,
								video.duration
									? new Date(video.duration * 1000).toISOString().slice(11, -5)
									: "N/A",
								formatDate(video.createdAt),
							]}
							slug={video.slug}
							status={video.status}
							onArchive={async () => {}}
							onPublish={async () => {
								await app.sdk.videos.publishVideo({
									slug: video.slug,
									status: "published",
								});
								videos.update({ ...video, status: "published" });
							}}
							onDraft={async () => {
								await app.sdk.videos.publishVideo({
									slug: video.slug,
									status: "draft",
								});
								videos.update({ ...video, status: "draft" });
							}}
							onUpload={() => {
								setSelectedVideo(video.id);
								setUploadDialogOpen(true);
							}}
						/>
					))}
			</Table.Wrapper>

			<Table.Pagination
				current={page}
				total={app.users.total}
				onPaginate={setPage}
			/>

			<CreateVideoDialog
				open={createDialogOpen}
				setOpen={setCreateDialogOpen}
				onCreate={async (video) => {
					const course = app.courses.items.find((c) => c.slug === params.slug);
					if (!course) throw new Error("Course not found");

					const { video: v } = await app.sdk.videos.createVideo({
						...video,
						duration: 0,
						courseId: course.id,
					});
					videos.add(v);
				}}
			/>

			<UploadVideoDialog
				open={uploadDialogOpen}
				setOpen={setUploadDialogOpen}
				onCreate={async ({ file, ...variant }) => {
					const video = videos.items.find((v) => v.id === selectedVideo);
					if (!video) throw new Error("Video not found");

					const { url } = await app.sdk.videos.createVideoVariant({
						videoId: video.id,
						duration: variant.duration,
						format: variant.format,
						quality: variant.quality,
					});

					await app.sdk.videos.upload(url, file);
				}}
			/>
		</div>
	);
}

/**
 * @description
 * This component displays the video title and thumbnail.
 */
function VideoName({ data }: VideoDataProps) {
	return (
		<div className="flex items-center gap-2">
			<img
				height={40}
				width={60}
				src={data.thumbnail}
				alt={data.title}
				className="rounded-md object-cover"
			/>

			<div className="flex flex-col">
				<Typography.Paragraph className="text-sm font-medium max-w-[70%] text-ellipsis overflow-hidden">
					{data.title}
				</Typography.Paragraph>

				{/* <Typography.Paragraph className="text-xs opacity-60 capitalize">
					{data.technology} - {data.tags.map((tag) => tag.name).join(", ")}
				</Typography.Paragraph> */}
			</div>
		</div>
	);
}

function VideoStatus({ status }: { status: Models.Video["status"] }) {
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
function Row({
	data,
	status,
	onArchive,
	onPublish,
	onDraft,
	onUpload,
	slug,
}: RowProps) {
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
						onUpload={onUpload}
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
	onUpload,
}: RowActionsProps) {
	return (
		<div
			className={twMerge(
				"absolute right-0",
				"py-2",
				"min-w-32 w-fit",
				"shadow-lg rounded-xl border",
				"bg-white",
				"text-sm text-gray-700 hidden",
				showing && "block z-10",
			)}
		>
			<button
				type="button"
				className="block w-full text-left px-4 py-2 hover:bg-gray-100"
			>
				Edit
			</button>

			<button
				type="button"
				className="block w-full text-left px-4 py-2 hover:bg-gray-100"
				onClick={onUpload}
			>
				Upload a video file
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

interface VideoDataProps {
	data: Pick<Models.Video, "title" | "thumbnail">;
}

interface RowProps {
	data: Array<string | React.ReactNode>;
	status: Models.Course["status"];
	slug: Models.Course["slug"];
	onArchive: () => void;
	onPublish: () => void;
	onDraft: () => void;
	onUpload: () => void;
}

interface RowActionsProps {
	showing: boolean;
	status: Models.Course["status"];
	slug: Models.Course["slug"];
	onArchive: () => void;
	onPublish: () => void;
	onDraft: () => void;
	onUpload: () => void;
}
