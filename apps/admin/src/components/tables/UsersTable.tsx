/* ---------- External ---------- */
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- UI ---------- */
import { Button, Table, Typography } from "@course/ui";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- Helpers ---------- */
import { formatDate } from "@course/helpers";

/* ---------- Hooks ---------- */
import { useCloseOnOutsideClick } from "../../hooks/close-on-outside-click";

/* ---------- Contexts ---------- */
import { useAppContext } from "../../contexts/AppContext";

/* ---------- Constants ---------- */
const itemsPerPage = 10;

export function UsersTable() {
	/* ---------- Hooks ---------- */
	const { app } = useAppContext();

	/* ---------- States ---------- */
	const [page, setPage] = useState(1);

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (page === 1) return;

		app.users.paginate(page);
	}, [page, app.users.paginate]);

	return (
		<div className="flex flex-col gap-2 max-w-4xl mx-auto w-full">
			<Typography.Heading className="font-medium text-[1.5rem] md:text-[1.5rem]">
				Users
			</Typography.Heading>

			<Table.Wrapper columns={["Name", "Role", "Created At", "Actions"]}>
				{app.users.items
					.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
					.slice((page - 1) * itemsPerPage, page * itemsPerPage)
					.map((user) => (
						<Row
							key={user.id}
							data={[
								<UserAvatar data={user} />,
								<UserRole
									role={user.role}
									onSelect={async (role) => {
										if (!app.user) throw new Error("User not authenticated");
										if (role === user.role) return;

										if (role === "admin") {
											await app.sdk.users.promote({ email: user.email });

											if (app.user.id !== user.id) return;
											app.logout();
											return;
										}

										await app.sdk.users.demote({ email: user.email });

										if (app.user.id !== user.id) return;
										app.logout();
									}}
								/>,
								formatDate(user.createdAt),
							]}
						/>
					))}
			</Table.Wrapper>

			<Table.Pagination
				current={page}
				total={app.users.total}
				onPaginate={setPage}
			/>
		</div>
	);
}

/**
 * @description
 * This component displays the user's avatar, name, and email.
 */
function UserAvatar({ data }: UserDataProps) {
	return (
		<div className="flex items-center gap-2">
			<img
				height={40}
				width={40}
				src={data.picture}
				alt={data.name}
				className="rounded-full object-cover"
			/>

			<div className="flex flex-col">
				<Typography.Paragraph className="text-sm font-medium">
					{data.name}
				</Typography.Paragraph>

				<Typography.Paragraph className="text-xs opacity-60">
					{data.email}
				</Typography.Paragraph>
			</div>
		</div>
	);
}

/**
 * @description
 * This component is used to display the user's role, providing a dropdown menu
 * with options to edit the role.
 */
function UserRole({ role, onSelect }: UserRoleProps) {
	const [open, setOpen] = useState(false);
	const ref = useCloseOnOutsideClick(() => setOpen(false));

	return (
		<div className="relative w-fit" ref={ref}>
			<Button
				bg="black"
				className="px-4 text-sm rounded-md capitalize"
				onClick={() => setOpen(!open)}
			>
				{role}
			</Button>

			{open && (
				<div className="absolute left-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-10 overflow-hidden">
					<ul className="text-sm text-gray-700">
						<li>
							<button
								type="button"
								disabled={role === "admin"}
								className="px-4 py-2 hover:bg-gray-100 cursor-pointer w-full text-left disabled:opacity-50 disabled:cursor-not-allowed"
								onClick={() => {
									onSelect("admin");
									setOpen(false);
								}}
							>
								Admin
							</button>
						</li>

						<li>
							<button
								type="button"
								disabled={role === "user"}
								className="px-4 py-2 hover:bg-gray-100 cursor-pointer w-full text-left disabled:opacity-50 disabled:cursor-not-allowed"
								onClick={() => {
									onSelect("user");
									setOpen(false);
								}}
							>
								User
							</button>
						</li>
					</ul>
				</div>
			)}
		</div>
	);
}

/**
 * @description
 * This component represents a row in the table, displaying user data and providing
 * actions.
 */
function Row({ data }: RowProps) {
	const [showActions, setShowActions] = useState(false);
	const ref = useCloseOnOutsideClick(() => setShowActions(false));

	return (
		<Table.Row>
			{data.map((cell, i) => (
				<Table.Cell key={i}>{cell}</Table.Cell>
			))}
			<Table.Cell>
				<div className="relative block w-fit" ref={ref}>
					<Button
						bg="black"
						className="block p-2 size-10 rounded-full"
						onClick={() => setShowActions(!showActions)}
					>
						⋮
					</Button>

					<RowActions showing={showActions} />
				</div>
			</Table.Cell>
		</Table.Row>
	);
}

/**
 * @description
 * This component displays the actions available for a row in the table.
 */
function RowActions({ showing }: RowActionsProps) {
	return (
		<div
			className={twMerge(
				"absolute right-0",
				"py-2",
				"w-32",
				"shadow-lg rounded-xl border",
				"bg-white",
				"text-sm text-gray-700 hidden",
				showing && "block z-10",
			)}
		>
			<button
				type="button"
				className="block w-full text-left px-4 py-2 hover:bg-gray-100"
			>
				Edit
			</button>

			<button
				type="button"
				className="block w-full text-left px-4 py-2 hover:bg-gray-100"
			>
				Duplicate
			</button>

			<button
				type="button"
				className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
			>
				Delete
			</button>
		</div>
	);
}

interface UserDataProps {
	data: Pick<Models.User, "name" | "picture" | "email">;
}

interface UserRoleProps {
	role: Models.User["role"];
	onSelect: (role: Models.User["role"]) => void;
}

interface RowProps {
	data: Array<string | React.ReactNode>;
}

interface RowActionsProps {
	showing: boolean;
}
