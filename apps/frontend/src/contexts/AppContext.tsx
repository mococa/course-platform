/* ---------- External ---------- */
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

/* ---------- SDK ---------- */
import { SDK } from "@course/sdk";

/* ---------- Models ---------- */
import type { Enums, Models } from "@course/models";

/* ---------- Hooks ---------- */
import { usePaginatable } from "@course/hooks";

/* ---------- Helpers ---------- */
import { Paginatable } from "@course/helpers";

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
	 * List of course IDs that the user is enrolled in.
	 * This state is updated when the user logs in or when the component mounts.
	 * It is used to determine which courses the user has access to.
	 */
	enrollments: Models.Course["id"][];

	/**
	 * @description
	 * List of all available courses.
	 * This state is populated when the component mounts and is used to display
	 * the courses in the application.
	 */
	courses: ReturnType<typeof usePaginatable<Course>>;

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
	/* ---------- States ---------- */
	const [user, setUser] = useState<Models.User | null>(
		sdk.authentication.getUser(),
	);
	const [enrollments, setEnrollments] = useState<Models.Course["id"][]>([]);

	const courses = usePaginatable<Course>(() => {
		const paginatable = new Paginatable(async (page) => {
			const { courses: u, pagination } = await sdk.courses.listPublished({
				page,
			});

			return { data: u, total: pagination.total };
		});

		return paginatable;
	});

	/* ---------- Effects ---------- */
	useEffect(() => {
		courses.paginate(1);
		if (!user) return;

		sdk.api.setHeader("Authorization", localStorage.getItem("token") || "");
		sdk.api.onUnauthorized(() => {
			localStorage.removeItem("token");
			localStorage.removeItem("user");
			setUser(null);
			setEnrollments([]);
			sdk.api.removeHeader("Authorization");
		});

		const userCoursesFetcher = async () => {
			const enrolls = await sdk.courses.listUserCourses();
			setEnrollments(enrolls.courses);
		};

		userCoursesFetcher();
	}, [user, courses.paginate]);

	/* ---------- Callbacks ---------- */
	/**
	 * @description
	 * Logs the user out by removing the token and user data from localStorage,
	 * the Authorization header from the SDK instance, and resetting the user
	 * and enrollments state.
	 */
	const logout = useCallback(async () => {
		setUser(null);
		setEnrollments([]);
		courses.reset();
		sdk.authentication.logout();
	}, [courses.reset]);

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
				setUser(user);
			},
		});
	}, []);

	/* ---------- Memos ---------- */
	const value = useMemo(
		() => ({
			user,
			enrollments,
			sdk,
			courses,
			login,
			logout,
		}),
		[user, courses, enrollments, login, logout],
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
