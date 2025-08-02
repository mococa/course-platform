/* ---------- External ---------- */
import { useEffect, useRef, useState } from "react";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- SDK ---------- */
import type { SDK } from "@course/sdk";

/* ---------- UI ---------- */
import { Dialog, Typography } from "@course/ui";

/* ---------- JSX ---------- */
/**
 * @description
 * Dialog component to watch a video.
 * It fetches the video variants and allows the user to select a quality.
 *
 * @param {Object} props - The component props.
 * @param {Models.Video} props.video - The video to watch.
 * @param {boolean} props.open - Whether the dialog is open.
 * @param {Function} props.onClose - Function to call when the dialog is closed.
 * @param {SDK} props.sdk - The SDK instance to use for fetching video data.
 *
 * @returns JSX for the WatchVideoDialog component.
 */
export function WatchVideoDialog({
	video,
	open,
	onClose,
	sdk,
}: WatchVideoDialogProps) {
	const [variants, setVariants] = useState<Models.VideoVariant[]>([]);
	const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(0);
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (!ref.current) return;
		if (!open) return;

		ref.current.showModal();
	}, [open]);

	const play = async () => {
		const { video: v } = await sdk.videos.watch({
			slug: video.slug,
		});

		setVariants(v.variants);
	};

	const handleClose = () => {
		onClose();
		if (!ref.current) return;
		ref.current.close();
	};

	return (
		<Dialog.Wrapper
			{...{ ref }}
			onCancel={handleClose}
			className="md:max-w-screen-2xl"
		>
			<Dialog.Header onClose={handleClose} />

			<div className="grid grid-rows-[1fr_auto] lg:grid-cols-[3fr_1fr] gap-4 px-6 pb-6">
				{variants.length ? (
					<video controls className="w-full h-full rounded-lg">
						<source
							src={variants[selectedVariantIndex].url}
							type={`video/${variants[selectedVariantIndex].format}`}
						/>
						<track
							kind="captions"
							src="captions.vtt"
							srcLang="en"
							label="English"
							default
						/>
						Your browser does not support the video tag.
					</video>
				) : (
					<div onClick={play} className="w-full relative cursor-pointer">
						<img
							src={video.thumbnail}
							alt={video.title}
							className="w-full brightness-75"
						/>

						<svg
							stroke="currentColor"
							fill="currentColor"
							stroke-width="0"
							viewBox="0 0 24 24"
							height="3rem"
							width="3rem"
							xmlns="http://www.w3.org/2000/svg"
							className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white"
						>
							<title>Play</title>

							<path d="M6 4v16a1 1 0 0 0 1.524 .852l13 -8a1 1 0 0 0 0 -1.704l-13 -8a1 1 0 0 0 -1.524 .852z" />
						</svg>
					</div>
				)}

				<div className="flex flex-col gap-2 text-white">
					<Typography.Heading className="text-md md:text-md font-semibold">
						{video.title}
					</Typography.Heading>

					<Typography.Paragraph className="text-white/70">
						{video.description}
					</Typography.Paragraph>

					<div className="flex flex-col gap-2">
						<Typography.Paragraph className="text-sm text-white/70">
							Select video quality:
						</Typography.Paragraph>

						<select
							className="bg-gray-800 text-white p-2 pr-4 rounded-lg w-full"
							onChange={(e) => {
								const selectedId = Number(e.target.value);
								const index = variants.findIndex((v) => v.id === selectedId);
								if (index !== -1) {
									setSelectedVariantIndex(index);
									if (!ref.current) return;
									const el = ref.current.querySelector("video");
									if (!el) return;
									el.load();
								}
							}}
						>
							<option value="" disabled selected={!variants.length}>
								Select video quality
							</option>

							{variants.map((variant) => (
								<option
									key={variant.id}
									value={variant.id}
									selected={variant.id === variants[selectedVariantIndex].id}
								>
									{variant.quality} - {variant.format.toUpperCase()}
								</option>
							))}
						</select>
					</div>
				</div>
			</div>
		</Dialog.Wrapper>
	);
}

interface WatchVideoDialogProps {
	video: Models.Video;
	open: boolean;
	onClose: () => void;
	sdk: SDK;
}
