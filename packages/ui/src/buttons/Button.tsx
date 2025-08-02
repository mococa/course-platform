/* ---------- External ---------- */
import type { ButtonHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- Types ---------- */
type Color = "magenta" | "gray" | "black";

/* ---------- Interfaces ---------- */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	bg?: Color;
	disabled?: boolean;
}

/* ---------- JSX ---------- */
/**
 * @description
 * A customizable button component that merges Tailwind CSS classes.
 * It accepts all standard HTML button attributes and applies default styles.
 * You can pass additional classes via the `className` prop.
 *
 * @returns JSX for a button element with merged styles.
 */
export function Button({ bg = "gray", ...props }: ButtonProps) {
	const background: Record<Color, string> = {
		magenta: "bg-accent focus:ring-accent/50",
		gray: "bg-[#111313] focus:ring-[#111313]/50",
		black: "bg-black border border-[#2a2627] focus:ring-black/50",
	};

	return (
		<button
			type="button"
			{...props}
			className={twMerge(
				"px-3 py-2",
				`${background[bg]} hover:brightness-95`,
				"text-white",
				"rounded-lg focus:outline-none focus:ring-2",
				"duration-200 transition-all",
				"disabled:opacity-70 disabled:cursor-not-allowed",
				props.className,
			)}
		>
			{props.children}
		</button>
	);
}
