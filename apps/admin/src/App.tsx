import { Divider } from "@course/ui";
import { LoggedInUser, OAuth } from "./components/Auth";
import { CoursesTable } from "./components/tables/CoursesTable";
import { UsersTable } from "./components/tables/UsersTable";
import { useAppContext } from "./contexts/AppContext";

function App() {
	const { app } = useAppContext();

	if (!app.user) {
		return (
			<main className="px-3 h-screen flex items-center justify-center bg-[#0b0809] text-white">
				<div className="flex flex-col items-center gap-4">
					<OAuth onClick={app.login} />

					<p className="text-lg">Please log in to access the admin panel.</p>
				</div>
			</main>
		);
	}

	return (
		<main className="px-3 h-screen flex flex-col bg-[#0b0809] text-white">
			<div className="max-w-4xl w-full mx-auto flex flex-col gap-2 py-6">
				<LoggedInUser
					name={app.user.name}
					picture={app.user.picture}
					onLogout={app.logout}
				/>

				<UsersTable />

				<Divider className="my-20" />

				<CoursesTable />
			</div>
		</main>
	);
}

export default App;
