/* ---------- External ---------- */
import type { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- Interfaces ---------- */
interface ParagraphProps extends HTMLAttributes<HTMLElement> {}

/* ---------- JSX ---------- */
/**
 * @description
 * A customizable typography paragraph component that merges Tailwind CSS classes.
 * It accepts all standard HTML attributes and applies default styles.
 * You can pass additional classes via the `className` prop.
 *
 * @returns JSX for a Paragraph Typography element with merged styles.
 */
export function Paragraph({ ...props }: ParagraphProps) {
	return (
		<span
			{...props}
			className={twMerge(
				"text-[#A1A1A1] text-medium leading-normal text-[16px] font-poppins",
				props.className,
			)}
		>
			{props.children}
		</span>
	);
}
