/* ---------- External ---------- */
import { useCallback, useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- Models ---------- */
import type { Enums, Models } from "@course/models";

/* ---------- UI ---------- */
import { Assets, Button, Dialog, Typography } from "@course/ui";

/* ---------- Helpers ---------- */
import { extractVideoMetadata } from "@course/helpers";

/**
 * @description
 * Dialog component for uploading a video.
 * It includes file input and metadata extraction.
 *
 * @param onCreate - Function to call when the video is created.
 * @param open - Boolean to control the dialog visibility.
 * @param setOpen - Function to set the dialog visibility state.
 *
 * @returns JSX for the UploadVideoDialog component.
 */
export function UploadVideoDialog({
	onCreate,
	open,
	setOpen,
}: UploadVideoDialogProps) {
	/* ---------- Refs ---------- */
	const ref = useRef<HTMLDialogElement>(null);

	/* ---------- States ---------- */
	const [format, setFormat] = useState<Enums.VideoFormat>("mp4");
	const [file, setFile] = useState<File | null>(null);
	const [duration, setDuration] = useState(0);
	const [quality, setQuality] = useState<Enums.VideoQuality>("720p");
	const [thumbnail, setThumbnail] = useState<string>("");

	/* ---------- Callbacks ---------- */
	const resetForm = useCallback(() => {
		setFile(null);
		setDuration(0);
		setFormat("mp4");
		setQuality("720p");
		setThumbnail("");
	}, []);

	const close = useCallback(() => {
		resetForm();
		setOpen(false);
		ref.current?.close();
	}, [resetForm, setOpen]);

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (!ref.current) return;
		if (!open) return;

		ref.current.showModal();
	}, [open]);

	useEffect(() => {
		if (!file) {
			resetForm();
			return;
		}

		const extractor = async () => {
			const metadata = await extractVideoMetadata(file);

			setDuration(metadata.duration);
			setFormat((metadata.format as Enums.VideoFormat) || "mp4");
			setThumbnail(metadata.thumbnail);
			setQuality((metadata.quality as Enums.VideoQuality) || "720p");
		};

		extractor();
	}, [file, resetForm]);

	return (
		<Dialog.Wrapper {...{ ref }} onCancel={close}>
			<Dialog.Header onClose={close}>Upload Video</Dialog.Header>

			<form
				onSubmit={async (e) => {
					e.preventDefault();
					e.stopPropagation();

					if (!file) return;

					await onCreate({
						duration,
						format,
						quality,
						file,
					});

					close();
				}}
			>
				<div className="flex flex-col gap-4 px-6">
					<InputFile onChange={setFile} thumbnail={thumbnail} />
				</div>

				<Dialog.Footer>
					<Button
						type="button"
						bg="black"
						className="font-medium text-sm"
						onClick={() => ref.current?.close()}
					>
						Close
					</Button>

					<Button type="submit" bg="magenta" className="font-medium text-sm">
						Create
					</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Wrapper>
	);
}

function InputFile({
	thumbnail,
	onChange,
}: {
	thumbnail?: string;
	onChange: (file: File | null) => void;
}) {
	const ref = useRef<HTMLInputElement>(null);
	const noFileSelected = !thumbnail;

	const RemoveButton = () => (
		<Button
			type="button"
			bg="black"
			onClick={() => {
				if (ref.current) {
					ref.current.value = "";
				}
				onChange(null);
			}}
			className="top-2 right-2 absolute p-2 rounded-full"
		>
			<Assets.Close />
		</Button>
	);

	return (
		<div
			className={twMerge(
				"flex items-center justify-center gap-2",
				"w-full h-52",
				"relative",
				"cursor-pointer",
				"rounded-lg",
				"border-2 border-dashed border-gray-600",
				"overflow-hidden",
				"bg-slate-950 hover:bg-gray-700 transition-colors",
				!noFileSelected && "border-none cursor-default",
			)}
			onClick={() => {
				if (noFileSelected && ref.current) {
					ref.current.click();
				}
			}}
		>
			<input
				ref={ref}
				id="file"
				className="hidden"
				accept="video/*"
				onChange={(e) => {
					const target = e.target as HTMLInputElement;
					if (target.files && target.files.length > 0) {
						onChange(target.files[0]);
					} else {
						onChange(null);
					}
				}}
				type="file"
			/>
			{thumbnail && (
				<img
					src={thumbnail}
					alt="Video thumbnail"
					className="size-full object-cover"
				/>
			)}
			{(thumbnail && !noFileSelected && <RemoveButton />) || (
				<Typography.Paragraph className="text-gray-400">
					Drop video file here or click to select
				</Typography.Paragraph>
			)}
		</div>
	);
}

interface UploadVideoDialogProps {
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	onCreate: (
		variant: Pick<Models.VideoVariant, "quality" | "format"> &
			Pick<Models.Video, "duration"> & { file: File },
	) => void | Promise<void>;
}
