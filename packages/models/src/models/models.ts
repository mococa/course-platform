import type { Enums } from "../enums/enums";

interface BaseModel {
	id: number;
	createdAt: string;
	updatedAt: string;
}

export namespace Models {
	export interface User extends BaseModel {
		/**
		 * @description
		 * User email address
		 */
		email: string;

		/**
		 * @description
		 * User's full name
		 */
		name: string;

		/**
		 * @description
		 * User's profile picture URL
		 */
		picture: string;

		/**
		 * @description
		 * User's role in the system
		 */
		role: Enums.UserRole;

		/**
		 * @description
		 * User's status in the system
		 */
		status: Enums.UserStatus;
	}

	export interface Course extends BaseModel {
		/**
		 * @description
		 * Title of the course
		 */
		title: string;

		/**
		 * @description
		 * Description of the course content
		 */
		description: string;

		/**
		 * @description
		 * URL of the course thumbnail image
		 */
		thumbnail: string;

		/**
		 * @description
		 * Unique slug for the course, used in URLs
		 */
		slug: string;

		/**
		 * @description
		 * ID of the user who created the course
		 */
		authorId: User["id"];

		/**
		 * @description
		 * Status of the course (e.g., 'draft', 'published', 'archived')
		 */
		status: Enums.CourseStatus;

		/**
		 * @description
		 * Technology or framework name used in the course
		 */
		technology: string;

		/**
		 * @description
		 * Price of the course in cents
		 */
		price: number;

		/**
		 * @description
		 * URL for the course demo or preview
		 */
		previewUrl: string;
	}

	export interface Video extends BaseModel {
		/**
		 * @description
		 * Title of the video
		 */
		title: string;

		/**
		 * @description
		 * Description of the video content
		 */
		description: string;

		/**
		 * @description
		 * URL of the video thumbnail image
		 */
		thumbnail: string;

		/**
		 * @description
		 * Duration of the video in seconds
		 */
		duration: number;

		/**
		 * @description
		 * Unique slug for the video, used in URLs
		 */
		slug: string;

		/**
		 * @description
		 * ID of the course this video belongs to
		 */
		courseId: Course["id"];

		/**
		 * @description
		 * Status of the video (e.g., 'draft', 'published', 'archived')
		 */
		status: Enums.VideoStatus;
	}

	export interface VideoVariant extends BaseModel {
		/**
		 * @description
		 * URL of the video file
		 */
		url: string;

		/**
		 * @description
		 * Format of the video file (e.g., 'mp4', 'webm')
		 */
		format: Enums.VideoFormat;

		/**
		 * @description
		 * Quality of the video (e.g., '720p', '1080p')
		 */
		quality: Enums.VideoQuality;

		/**
		 * @description
		 * Size of the video file in bytes
		 */
		size: number;

		/**
		 * @description
		 * ID of the video this variant belongs to
		 */
		videoId: Video["id"];
	}

	export interface CourseTag extends BaseModel {
		/**
		 * @description
		 * Name of the tag
		 */
		tagId: Tag["id"];

		/**
		 * @description
		 * ID of the course this tag is associated with
		 */
		courseId: Course["id"];
	}

	export interface Tag extends BaseModel {
		/**
		 * @description
		 * Name of the tag
		 */
		name: string;
	}

	export interface CourseEnrollment extends BaseModel {
		/**
		 * @description
		 * ID of the user enrolled in the course
		 */
		userId: User["id"];

		/**
		 * @description
		 * ID of the course the user is enrolled in
		 */
		courseId: Course["id"];
	}
}
