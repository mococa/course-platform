/* ---------- Models ---------- */
import type { Enums, Models } from "@course/models";

/* ---------- API ---------- */
import type { API } from "../api/api";

/**
 * @description
 * Authentication related requests for the SDK.
 */
export class Authentication {
	private api: API;

	constructor(api: API) {
		this.api = api;
	}

	/**
	 * @description
	 * Fetches the currently logged-in user from localStorage.
	 * It checks if the token in the API headers matches the token stored in localStorage.
	 * If they match, it returns the user object; otherwise, it returns null.
	 *
	 * @returns {Models.User | null} - The user object if authenticated, otherwise null.
	 */
	getUser(): Models.User | null {
		const token = localStorage.getItem("token");
		if (!token) {
			return null;
		}

		const user = localStorage.getItem("user");
		if (!user) {
			return null;
		}

		return JSON.parse(user) as Models.User;
	}

	/**
	 * @description
	 * Open a popup window for OAuth login with the specified provider.
	 * When the user successfully logs in, the popup will send a message back with the token and user information.
	 *
	 * @param params - The parameters for the login process.
	 */
	login(params: AuthParams.Login) {
		window.open(
			`${this.api.baseUrl}/auth/${params.provider}`,
			`Sign in with ${params.provider}`,
			"left=100,top=100,width=500,height=720",
		);

		const controller = new AbortController();

		const onmessage = (event: MessageEvent) => {
			if (event.origin !== this.api.baseUrl) return;

			const data = event.data as {
				type: string;
				data: {
					token: string;
					user: Models.User;
				};
			};

			if (data.type !== "oauth-callback") {
				return;
			}

			const { token, user } = data.data;
			this.api.setHeader("Authorization", token);
			localStorage.setItem("token", token);
			localStorage.setItem("user", JSON.stringify(user));
			params.onSuccess({ token, user });
			controller.abort(); // Remove the listener
		};

		window.addEventListener("message", onmessage, {
			signal: controller.signal,
		});
	}

	/**
	 * @description
	 * Logs the user out using a token stored in localStorage,
	 * clearing the token and user data from localStorage afterwards.
	 */
	async logout() {
		localStorage.removeItem("token");
		localStorage.removeItem("user");
		this.api.removeHeader("Authorization");
		return this.api.request("GET", "/logout");
	}
}

/**
 * @description
 * Courses related requests for the SDK.
 */
export class Courses {
	private api: API;

	constructor(api: API) {
		this.api = api;
	}

	/**
	 * @description
	 * Fetches all courses available.
	 */
	async listPublished(params: CoursesParams.List) {
		type Joins = {
			tags: Array<Models.CourseTag & Pick<Models.Tag, "name">>;
		};

		type Response = {
			courses: Array<Models.Course & Joins>;
			pagination: Pagination;
		};

		return this.api.request<Response>("GET", "/courses", params);
	}

	/**
	 * @access Admin
	 * @description
	 * Fetches all courses available, including unpublished ones.
	 */
	async listAll(params: CoursesParams.ListAll) {
		type Joins = {
			tags: Array<Models.CourseTag & Models.Tag>;
		};

		type Response = {
			courses: Array<Models.Course & Joins>;
			pagination: Pagination;
		};

		return this.api.request<Response>("GET", "/admin/courses", params);
	}

	/**
	 * @description
	 * Fetches courses that the user is enrolled in.
	 */
	async listUserCourses() {
		type Response = {
			courses: number[];
		};

		return this.api.request<Response>("GET", "/user/courses");
	}

	/**
	 * @description
	 * Fetches all videos for a specific course.
	 *
	 * @param params - The parameters for fetching videos.
	 */
	async listVideos(params: CoursesParams.ListVideos) {
		type Response = {
			videos: Models.Video[];
		};

		return this.api.request<Response>("GET", `/courses/${params.slug}/videos`);
	}

	/**
	 * @access Admin
	 * @description
	 * Fetches all videos for a specific course, including pagination.
	 *
	 * @param params - The parameters for fetching all videos.
	 */
	async listAllVideos(params: CoursesParams.ListAllVideos) {
		type Response = {
			videos: Models.Video[];
			pagination: Pagination;
		};

		return this.api.request<Response>(
			"GET",
			`/admin/courses/${params.slug}/videos`,
			params,
		);
	}

	/**
	 * @access Admin
	 * @description
	 * Creates a new course with the provided details.
	 *
	 * @param params - The parameters for creating the course.
	 */
	async createCourse(params: CoursesParams.CreateCourse) {
		type Joins = {
			tags: Array<Models.CourseTag & Models.Tag>;
		};

		type Response = {
			course: Models.Course & Joins;
		};

		return this.api.request<Response>("POST", "/admin/courses", params);
	}

	/**
	 * @access Admin
	 * @description
	 * Archives a course by its slug.
	 *
	 * @param params - The parameters for archiving the course.
	 */
	async archiveCourse(params: CoursesParams.ArchiveCourse) {
		type Response = {
			course: Models.Course;
		};

		return this.api.request<Response>(
			"DELETE",
			`/admin/courses/${params.slug}`,
			params,
		);
	}

	/**
	 * @access Admin
	 * @description
	 * Publishes or unpublishes a course by its slug.
	 *
	 * @param params - The parameters for publishing or unpublishing the course.
	 */
	async publishCourse(params: CoursesParams.PublishCourse) {
		type Response = {
			course: Models.Course;
		};

		return this.api.request<Response>(
			"PUT",
			`/admin/courses/${params.slug}?status=${params.status}`,
		);
	}
}

/**
 * @description
 * Payments related requests for the SDK.
 */
export class Payments {
	private api: API;

	constructor(api: API) {
		this.api = api;
	}

	/**
	 * @description
	 * Creates a payment intent for a course.
	 *
	 * @param params - The parameters for creating the payment intent.
	 */
	async createPaymentIntent(params: PaymentsParams.CreatePaymentIntentParams) {
		return this.api.request<{ intent: { client_secret: string } }>(
			"POST",
			"/create-payment-intent",
			params,
		);
	}
}

/**
 * @description
 * Videos related requests for the SDK.
 */
export class Videos {
	private api: API;

	constructor(api: API) {
		this.api = api;
	}

	/**
	 * @description
	 * Fetches a specific video by its slug.
	 *
	 * @param params - The parameters for fetching the video.
	 */
	async watch(params: VideosParams.WatchVideo) {
		type Joins = {
			variants: Models.VideoVariant[];
		};

		type Response = {
			video: Models.Video & Joins;
		};

		return this.api.request<Response>(
			"GET",
			`/videos/${params.slug}/watch`,
			params,
		);
	}

	/**
	 * @access Admin
	 * @description
	 * Creates a new video with the provided details.
	 *
	 * @param params - The parameters for creating the video.
	 */
	async createVideo(params: VideosParams.CreateVideo) {
		type Response = {
			video: Models.Video;
		};

		return this.api.request<Response>("POST", "/admin/videos", params);
	}

	/**
	 * @access Admin
	 * @description
	 * Creates a new video variant for a specific video.
	 *
	 * @param params - The parameters for creating the video variant.
	 */
	async createVideoVariant(params: VideosParams.CreateVideoVariant) {
		type Response = {
			variant: Models.VideoVariant;
			url: string;
		};

		return this.api.request<Response>("POST", "/admin/videos/variants", params);
	}

	async upload(url: string, file: File) {
		const formData = new FormData();
		formData.append("file", file);
		formData.append("Content-Type", file.type);

		const response = await fetch(url, {
			method: "PUT",
			body: file,
		});

		if (!response.ok) {
			throw new Error("Failed to upload video");
		}

		return response;
	}

	/**
	 * @access Admin
	 * @description
	 * Publishes or unpublishes a video by its slug.
	 *
	 * @param params - The parameters for publishing or unpublishing the video.
	 */
	async publishVideo(params: VideosParams.PublishVideo) {
		type Response = {
			video: Models.Video;
		};

		return this.api.request<Response>(
			"PUT",
			`/admin/videos/${params.slug}?status=${params.status}`,
		);
	}
}

export class Users {
	private api: API;

	constructor(api: API) {
		this.api = api;
	}

	/**
	 * @access Admin
	 * @description
	 * Fetches all users signed up in the platform.
	 *
	 * @param params - The parameters for fetching users.
	 */
	async listAll(params: UsersParams.ListAll) {
		type Response = {
			users: Models.User[] | null;
			pagination: Pagination;
		};

		return this.api.request<Response>("GET", "/admin/users", params);
	}

	/**
	 * @access Admin
	 * @description
	 * Promotes a user to an admin role.
	 *
	 * @param params - The parameters for promoting a user.
	 */
	async promote(params: UsersParams.Promote) {
		type Response = {
			email: Models.User["email"];
			role: Models.User["role"];
			message: string;
		};

		return this.api.request<Response>("PUT", "/admin/users/promote", params);
	}

	/**
	 * @access Admin
	 * @description
	 * Demotes a user from an admin role.
	 *
	 * @param params - The parameters for demoting a user.
	 */
	async demote(params: UsersParams.Demote) {
		type Response = {
			email: Models.User["email"];
			role: Models.User["role"];
			message: string;
		};

		return this.api.request<Response>("PUT", "/admin/users/demote", params);
	}
}

namespace UsersParams {
	export interface ListAll {
		/** Page number for pagination */
		page: number;
	}

	export interface Promote {
		/** Email address */
		email: string;
	}

	export interface Demote {
		/** Email address */
		email: string;
	}
}

namespace PaymentsParams {
	export interface CreatePaymentIntentParams {
		courseId: Models.Course["id"];
	}
}

namespace VideosParams {
	export interface WatchVideo {
		/** Video Slug */
		slug: string;
	}

	export interface CreateVideo {
		title: string;
		description: string;
		thumbnail: string;
		duration: number;
		courseId: Models.Course["id"];
	}

	export interface CreateVideoVariant {
		videoId: Models.Video["id"];
		format: Enums.VideoFormat;
		quality: Enums.VideoQuality;
		duration: number;
	}

	export interface PublishVideo {
		slug: Models.Video["slug"];
		status: Enums.VideoStatus;
	}
}

namespace CoursesParams {
	export interface List {
		page: number;
	}

	export interface ListAll {
		page: number;
	}

	export interface ListVideos {
		/** Course Slug */
		slug: string;
	}

	export interface ListAllVideos {
		slug: Models.Course["slug"];
		page: number;
	}

	export interface CreateCourse {
		title: string;
		thumbnail: string;
		technology: string;
		description: string;
		previewUrl: string;
		price: number;
		slug: string;
		tags: string[];
	}

	export interface ArchiveCourse {
		slug: Models.Course["slug"];
	}

	export interface PublishCourse {
		slug: Models.Course["slug"];
		status: Enums.CourseStatus;
	}
}

namespace AuthParams {
	export interface Login {
		provider: Enums.OAuthProvider;
		onSuccess: (params: { token: string; user: Models.User }) => void;
	}
}

interface Pagination {
	limit: number;
	page: number;
	total: number;
	offset: number;
}
