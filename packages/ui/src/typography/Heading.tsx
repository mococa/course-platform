/* ---------- External ---------- */
import type { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

/* ---------- Types ---------- */
type Variant = "xl" | "xxl";

/* ---------- Interfaces ---------- */
interface HeadingProps extends HTMLAttributes<HTMLElement> {
	variant?: Variant;
}

/* ---------- JSX ---------- */
/**
 * @description
 * A customizable typography heading component that merges Tailwind CSS classes.
 * It accepts all standard HTML attributes and applies default styles.
 * You can pass additional classes via the `className` prop.
 *
 * @returns JSX for a Heading Typography element with merged styles.
 */
export function Heading({ variant = "xl", ...props }: HeadingProps) {
	const fontSize: Record<Variant, string> = {
		xl: "text-[2rem] md:text-[3rem] leading-[125%]",
		xxl: "text-[1.75rem] md:text-[3.5rem] leading-[125%]",
	};

	return (
		<b
			{...props}
			className={twMerge(
				`text-white text-bold ${fontSize[variant]}`,
				"font-inter",
				props.className,
			)}
		>
			{props.children}
		</b>
	);
}
