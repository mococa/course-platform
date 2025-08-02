export namespace Enums {
	export type UserRole = "admin" | "user" | "guest";
	export type UserStatus = "active" | "inactive" | "banned";
	export type VideoFormat = "mp4" | "webm" | "avi" | "mkv";
	export type VideoQuality =
		| "144p"
		| "240p"
		| "360p"
		| "480p"
		| "720p"
		| "1080p"
		| "4K";
	export type CourseStatus = "draft" | "published" | "archived";
	export type VideoStatus = "draft" | "published" | "archived";
	export type OAuthProvider = "google" | "discord" | "github";
}
