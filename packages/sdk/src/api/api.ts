/* ---------- Types ---------- */
type RequestType = "GET" | "POST" | "PUT" | "DELETE";

export class API {
	headers: Record<string, string>;
	public readonly baseUrl: string;
	private controllers: Set<AbortController>;

	constructor(baseUrl: string) {
		this.baseUrl = baseUrl;
		this.headers = {};
		this.controllers = new Set();
	}

	/**
	 * @description
	 * Sets a callback to be called when the API request is unauthorized (HTTP 401).
	 *
	 * @param callback - The function to call when an unauthorized request occurs.
	 */
	onUnauthorized(callback: () => void): void {
		window.addEventListener("unauthorized", callback);
	}

	/**
	 * @description
	 * Sets a callback to be called when the API request is forbidden (HTTP 403).
	 *
	 * @param callback - The function to call when a forbidden request occurs.
	 */
	onForbidden(callback: () => void): void {
		window.addEventListener("forbidden", callback);
	}

	/**
	 * @description
	 * Sets a custom header for the API requests.
	 *
	 * @param key - The header key.
	 * @param value - The header value.
	 */
	setHeader(key: string, value: string): void {
		this.headers[key] = value;
	}

	/**
	 * @description
	 * Removes a custom header from the API requests.
	 *
	 * @param key - The header key to remove.
	 */
	removeHeader(key: string): void {
		delete this.headers[key];
	}

	private findLastController() {
		if (this.controllers.size === 0) return null;

		const controllersArray = Array.from(this.controllers);
		return controllersArray[controllersArray.length - 1];
	}

	/**
	 * @description
	 * Cancels the last API request made.
	 */
	cancel() {
		if (!this.controllers.size) return;

		const controller = this.findLastController();
		if (!controller) return;

		controller.abort();
		this.controllers.delete(controller);
	}

	/**
	 * @description
	 * Cancels all API requests made.
	 */
	cancelAll() {
		for (const controller of this.controllers) {
			controller.abort();
		}

		this.controllers.clear();
	}

	/**
	 * @description
	 * Makes an API request to the specified endpoint with the given parameters.
	 *
	 * @param type - The HTTP method (GET, POST, PUT, DELETE).
	 * @param endpoint - The API endpoint to call.
	 * @param params - The parameters to send with the request.
	 * @returns A promise that resolves to the response data.
	 */
	async request<T>(
		type: RequestType,
		endpoint: string,
		params?: unknown,
	): Promise<T> {
		const url = new URL(endpoint, this.baseUrl);
		const controller = new AbortController();

		const options: RequestInit = {
			method: type,
			signal: controller.signal,
			headers: {
				"Content-Type": "application/json",
				...this.headers,
			},
		};

		this.controllers.add(controller);

		if (type === "GET") {
			const query = new URLSearchParams(params as Record<string, string>);
			url.search = query.toString();
		} else {
			options.body = JSON.stringify(params);
		}

		const res = await fetch(url.toString(), options);
		if (!res.ok) {
			const dispatches = {
				403: "forbidden",
				401: "unauthorized",
			};

			if (dispatches[res.status]) {
				window.dispatchEvent(new Event(dispatches[res.status]));
				return;
			}

			throw new Error(`API request failed with status ${res.status}`);
		}
		const response = (await res.json()) as T;

		this.controllers.delete(controller);

		return response;
	}
}
