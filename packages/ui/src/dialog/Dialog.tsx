/* ---------- External ---------- */
import type { DialogHTMLAttributes, HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- UI ---------- */
import { Assets, Button, Typography } from "..";

/* ---------- Interfaces ---------- */
interface WrapperProps extends DialogHTMLAttributes<HTMLDialogElement> {}

interface HeaderProps extends HTMLAttributes<HTMLDivElement> {
	onClose: () => void;
}

interface FooterProps extends HTMLAttributes<HTMLDivElement> {}

/* ---------- JSX ---------- */
/**
 * @description
 * Footer component for the dialog.
 * It accepts children and additional HTML attributes.
 *
 * @returns JSX for a footer element with merged styles.
 */
export function Footer({ children, ...props }: FooterProps) {
	return (
		<footer
			className={twMerge(
				"flex justify-end gap-2",
				"border-t border-[#2a2627]",
				"p-6 mt-6",
				"bg-[##06060c]",
				props.className,
			)}
		>
			{children}
		</footer>
	);
}

/**
 * @description
 * Header component for the dialog.
 * It accepts children as a title, an onClose function, and additional HTML attributes.
 *
 * @returns JSX for a header element with merged styles.
 */
export function Header({ children, onClose, ...props }: HeaderProps) {
	return (
		<header
			{...props}
			className={twMerge(
				"flex items-center justify-between p-6 pb-0 mb-1",
				props.className,
			)}
		>
			<Typography.Heading className="text-md md:text-md font-semibold text-white">
				{children}
			</Typography.Heading>

			<Button
				type="button"
				bg="black"
				onClick={() => onClose()}
				className="p-2 rounded-md"
			>
				<Assets.Close />
			</Button>
		</header>
	);
}

/**
 * @description
 * Wrapper component for the dialog.
 * It accepts children and additional HTML attributes.
 *
 * @returns JSX for a dialog element with merged styles.
 */
export function Wrapper({ children, ...props }: WrapperProps) {
	return (
		<dialog
			{...props}
			className={twMerge(
				"hidden",
				"backdrop:bg-[#232323]/50 bg-[#030303] transition-discrete starting:open:opacity-0",
				"inset-0 fixed z-50",
				"open:flex flex-col self-center justify-self-center gap-2",
				"py-1 md:m-2 mb-[20%]",
				"md:max-w-lg w-full",
				"rounded-xl",
				props.className,
			)}
		>
			{children}
		</dialog>
	);
}
