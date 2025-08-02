/* ---------- External ---------- */
import type { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- Interfaces ---------- */
interface DividerProps extends HTMLAttributes<HTMLHRElement> {}

/* ---------- JSX ---------- */
/**
 * @description
 * A customizable typography heading component that merges Tailwind CSS classes.
 * It accepts all standard HTML attributes and applies default styles.
 * You can pass additional classes via the `className` prop.
 *
 * @returns JSX for a Divider element with merged styles.
 */
export function Divider(props: DividerProps) {
	return (
		<hr
			{...props}
			className={twMerge(
				"block",
				"h-[1px]",
				"border-0 border-t border-[#A1A1A1]/20",
				props.className,
			)}
		/>
	);
}
