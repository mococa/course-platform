/* ---------- External ---------- */
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useNavigate } from "react-router";

/* ---------- SDK ---------- */
import { SDK } from "@course/sdk";

/* ---------- Helpers ---------- */
import { Paginatable } from "@course/helpers";

/* ---------- Models ---------- */
import type { Enums, Models } from "@course/models";

/* ---------- Hooks ---------- */
import { usePaginatable } from "@course/hooks";

type Course = Models.Course & {
	tags: Array<Models.CourseTag & Pick<Models.Tag, "name">>;
};

/* ---------- Interfaces ---------- */
interface Context {
	/**
	 * @description
	 * The SDK instance used for making API requests.
	 * It is initialized with the base URL from environment variables.
	 * This state is used to interact with the backend services.
	 */
	sdk: SDK;

	/**
	 * @description
	 * The currently logged-in user.
	 * This state is updated when the user logs in or logs out.
	 * It is used to display user information and manage authentication.
	 */
	user: Models.User | null;

	/**
	 * @description
	 * List of users signed up in the platform.
	 */
	users: ReturnType<typeof usePaginatable<Models.User>>;

	/**
	 * @description
	 * List of all courses.
	 */
	courses: ReturnType<typeof usePaginatable<Course>>;

	/**
	 * @description
	 * List of all videos for each course.
	 */
	videos: Map<string, Paginatable<Models.Video>>;

	/**
	 * @description
	 * Method to log in the user using an OAuth provider.
	 * It opens a new window for the OAuth flow and updates the user state on success.
	 */
	login: (provider: Enums.OAuthProvider) => Promise<void>;

	/**
	 * @description
	 * Method to log out the user.
	 * It clears the user state, removes the token from localStorage,
	 * and resets the enrollments state.
	 */
	logout: () => Promise<void>;
}

const AppContext = createContext<Context | null>(null);

const sdk = new SDK({
	baseUrl: import.meta.env.VITE_API_BASE_URL,
});

/**
 * @description
 * Component that provides the application context to its children.
 * It holds data such as user, available courses and enrollments.
 * It also provides methods for logging in and out.
 *
 * This component initializes the SDK, fetches the list of courses,
 * and manages user authentication state.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be rendered within the provider.
 *
 * @returns The AppContext provider wrapping the children.
 */
export function AppProvider({ children }: React.PropsWithChildren) {
	const navigate = useNavigate();

	/* ---------- States ---------- */
	const [user, setUser] = useState<Models.User | null>(
		sdk.authentication.getUser(),
	);

	const users = usePaginatable<Models.User>(
		new Paginatable(async (page) => {
			const { users: u, pagination } = await sdk.users.listAll({ page });

			return { data: u, total: pagination.total };
		}),
	);

	const videos = new Map<string, Paginatable<Models.Video>>();

	const courses = usePaginatable<Course>(() => {
		const paginatable = new Paginatable(async (page) => {
			const { courses: u, pagination } = await sdk.courses.listAll({ page });

			return { data: u, total: pagination.total };
		});

		return paginatable;
	});

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (!user) return;

		sdk.api.setHeader("Authorization", localStorage.getItem("token") || "");
		sdk.api.onUnauthorized(() => {
			localStorage.removeItem("token");
			localStorage.removeItem("user");
			setUser(null);
			users.reset();
			courses.reset();
			sdk.api.removeHeader("Authorization");
			navigate("/");
		});

		users.paginate(1).catch(() => null);
		courses.paginate(1).catch(() => null);
	}, [
		users.paginate,
		courses.paginate,
		user,
		users.reset,
		courses.reset,
		navigate,
	]);

	/* ---------- Callbacks ---------- */
	/**
	 * @description
	 * Logs the user out by removing the token and user data from localStorage,
	 * the Authorization header from the SDK instance, and resetting the user
	 * and enrollments state.
	 */
	const logout = useCallback(async () => {
		setUser(null);
		users.reset();
		courses.reset();

		sdk.authentication.logout();
	}, [users.reset, courses.reset]);

	/**
	 * @description
	 * Logs the user in using the specified OAuth provider.
	 * It opens a new window logging into the selected provider and
	 * on success, it stores the token and user data in localStorage,
	 * sets the Authorization header, and updates the user state.
	 */
	const login = useCallback(async (provider: Enums.OAuthProvider) => {
		return sdk.authentication.login({
			provider,
			onSuccess: ({ user }) => {
				if (user.role !== "admin") {
					alert("You do not have permission to access this page.");
					return;
				}

				setUser(user);
			},
		});
	}, []);

	/* ---------- Memos ---------- */
	const value = useMemo(
		() => ({
			user,
			users,
			sdk,
			courses,
			videos,
			login,
			logout,
		}),
		[user, courses, users, videos, login, logout],
	);

	return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * @description
 * Custom hook providing access to the SDK, user, enrollments, and courses.
 * It throws an error if used outside of the AppProvider.
 *
 * @throws {Error} If used outside of AppProvider
 * @returns The context containing SDK, user, enrollments, and courses.
 */
export function useAppContext() {
	const context = useContext(AppContext);
	if (!context) {
		throw new Error("useAppContext must be used within a Provider");
	}

	return { app: context };
}
