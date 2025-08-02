/* ---------- External ---------- */
import { twMerge } from "tailwind-merge";

/* ---------- UI ---------- */
import { Assets, Button, Typography } from "..";

/* ---------- Interfaces ---------- */
interface TableProps {
	/** Table columns */
	columns: string[];
}

interface PaginationProps {
	/** The current page number. */
	current: number;
	/** The total number of pages. */
	total: number;
	/** Function to handle pagination changes. */
	onPaginate: React.Dispatch<React.SetStateAction<number>>;
}

/* ---------- JSX ---------- */
/**
 * @description
 * Wrapper component for a table with a sticky header.
 * It accepts children, columns, and additional HTML attributes.
 *
 * @returns JSX for a styled table element with a sticky header.
 */
export function Wrapper({
	children,
	columns,
	className,
	...props
}: React.HTMLAttributes<HTMLTableElement> & TableProps) {
	return (
		<table
			{...props}
			className={twMerge("w-full caption-bottom text-sm", className)}
		>
			<thead className="sticky top-0">
				<tr className="data-[state=selected]:bg-muted border-b transition-colors hover:bg-transparent text-gray-400 border-[#2a2627]">
					{columns.map((column) => (
						<th
							key={column}
							className="text-muted-foreground h-12 px-3 text-left align-middle font-medium has-[role=checkbox]:w-px [&:has([role=checkbox])]:pr-0"
						>
							{column}
						</th>
					))}
				</tr>
			</thead>

			<tbody className="divide-y divide-[#2a2627]">{children}</tbody>
		</table>
	);
}

/**
 * @description
 * Row component for a table.
 * It accepts children and additional HTML attributes.
 *
 * @returns JSX for a styled table row element.
 */
export function Row({
	children,
	className,
	...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
	return (
		<tr
			{...props}
			className={twMerge("h-20 not:last:border-b border-[#2a2627]", className)}
		>
			{children}
		</tr>
	);
}

/**
 * @description
 * Cell component for a table row.
 * It accepts children and additional HTML attributes.
 *
 * @returns JSX for a styled table cell element.
 */
export function Cell({
	children,
	className,
	...props
}: React.HTMLAttributes<HTMLTableCellElement>) {
	return (
		<td
			{...props}
			className={twMerge("px-3 py-2 whitespace-nowrap", className)}
		>
			{children}
		</td>
	);
}

/**
 * @description
 * Pagination component for navigating through pages of data.
 * It displays the current page, total pages, and provides buttons to navigate
 * between pages. It dynamically adjusts the number of page buttons shown based
 * on the current page and total pages, ensuring a maximum of 3 buttons are visible
 * at a time, with ellipses ("...") indicating skipped pages.
 *
 * @returns JSX for the pagination controls.
 */
export function Pagination({ current, total, onPaginate }: PaginationProps) {
	const maxButtons = 3;
	const isFirst = current === 1;
	const isLast = current === total;

	const getPageItems = () => {
		const pages: (number | "...")[] = [];

		let start = Math.max(1, current - 1);
		let end = Math.min(total, current + 1);

		// Expand window if near edges
		while (end - start + 1 < maxButtons && start > 1) start--;
		while (end - start + 1 < maxButtons && end < total) end++;

		if (start > 1) {
			pages.push("...");
		}

		for (let i = start; i <= end; i++) {
			pages.push(i);
		}

		if (end < total) {
			pages.push("...");
		}

		return pages;
	};

	const pageItems = getPageItems();

	return (
		<div className="flex flex-col items-center gap-2">
			<Typography.Paragraph className="text-gray-400 flex gap-1 items-center">
				Page
				<Typography.Paragraph className="text-white">
					{current}
				</Typography.Paragraph>
				of
				<Typography.Paragraph className="text-white">
					{total}
				</Typography.Paragraph>
			</Typography.Paragraph>

			<nav>
				<ul className="flex items-center gap-2">
					<li>
						<Button
							bg="black"
							className="size-10 rounded-md text-sm"
							disabled={isFirst}
							onClick={() => {
								onPaginate((p) => Math.max(1, p - 1));
							}}
						>
							<Assets.ChevronLeft />
						</Button>
					</li>

					{pageItems.map((item, i) => (
						<li key={i}>
							{item === "..." ? (
								<Button
									disabled
									className="text-gray-400 size-10 bg-transparent disabled:cursor-default"
								>
									...
								</Button>
							) : (
								<Button
									bg="black"
									className={twMerge(
										"size-10 rounded-md text-sm",
										item !== current ? "border-none" : "bg-transparent",
									)}
									onClick={() => {
										if (item !== current) {
											onPaginate(item);
										}
									}}
								>
									{item}
								</Button>
							)}
						</li>
					))}

					<li>
						<Button
							bg="black"
							disabled={isLast}
							className="size-10 rounded-md text-sm"
							onClick={() => {
								onPaginate((p) => Math.min(total, p + 1));
							}}
						>
							<Assets.ChevronLeft className="rotate-180" />
						</Button>
					</li>
				</ul>
			</nav>
		</div>
	);
}
