/* ---------- API ---------- */
import { API } from "../api/api";

/* ---------- Requests ---------- */
import {
	Authentication,
	Courses,
	Payments,
	Users,
	Videos,
} from "../requests/requests";

/**
 * @description
 * SDK for interacting with the Back-end server
 */
export class SDK {
	public readonly api: API;
	public readonly authentication: Authentication;
	public readonly courses: Courses;
	public readonly payments: Payments;
	public readonly videos: Videos;
	public readonly users: Users;

	constructor({ baseUrl }: { baseUrl: string }) {
		this.api = new API(baseUrl);

		this.authentication = new Authentication(this.api);
		this.courses = new Courses(this.api);
		this.payments = new Payments(this.api);
		this.videos = new Videos(this.api);
		this.users = new Users(this.api);
	}
}
