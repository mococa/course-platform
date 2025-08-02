type VideoMetadata = {
	duration: number;
	format: string;
	thumbnail: string; // base64 PNG
	quality: ReturnType<typeof getVideoQuality>;
};

/**
 * @description
 * Extracts metadata from a video file, including its duration, format, and a base64-encoded thumbnail image.
 * This function creates a video element, loads the file, and captures the metadata once available.
 * It handles cases where the video duration might be infinite (e.g., live streams) by seeking to a specific time.
 * The thumbnail is captured by drawing the video frame onto a canvas element and converting it to a base64-encoded PNG image.
 *
 * @param file - The video file to extract metadata from.
 * @returns A promise that resolves to an object containing the video's duration, format, and a base64-encoded thumbnail image.
 */
export function extractVideoMetadata(file: File): Promise<VideoMetadata> {
	return new Promise((resolve, reject) => {
		const video = document.createElement("video");
		video.preload = "metadata";
		video.src = URL.createObjectURL(file);
		video.crossOrigin = "anonymous"; // optional, safe default
		video.muted = true;

		const format = file.type.split("/")[1] || "mp4";

		video.onerror = () => {
			reject(new Error("Failed to load video metadata"));
		};

		video.onloadedmetadata = () => {
			const finalize = () => {
				const duration = Math.floor(video.duration);
				const seekTime = Math.min(1, video.duration - 0.1);
				video.currentTime = seekTime;
			};

			// Handle infinite duration (e.g. stream or missing metadata)
			if (video.duration === Number.POSITIVE_INFINITY) {
				video.currentTime = Number.MAX_SAFE_INTEGER;
				video.ontimeupdate = () => {
					video.ontimeupdate = null;
					finalize();
				};
			} else {
				finalize();
			}
		};

		video.onseeked = () => {
			const canvas = document.createElement("canvas");
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;

			const ctx = canvas.getContext("2d");
			if (!ctx) return reject(new Error("Could not get canvas context"));

			ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
			const thumbnail = canvas.toDataURL("image/png");

			resolve({
				duration: Math.floor(video.duration),
				format,
				thumbnail,
				quality: getVideoQuality(video.videoHeight),
			});
		};
	});
}

function getVideoQuality(height: number) {
	if (height >= 2160) return "4K";
	if (height >= 1440) return "1440p";
	if (height >= 1080) return "1080p";
	if (height >= 720) return "720p";
	if (height >= 480) return "480p";
	if (height >= 360) return "360p";
	if (height >= 240) return "240p";
	return "";
}
