/* ---------- External ---------- */
import type { InputHTMLAttributes } from "react";

/* ---------- Interfaces ---------- */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	id: string;
	label: string;
	value: string;
	setValue: (value: string) => void;
}

/* ---------- JSX ---------- */
/**
 * @description
 * Text input component for user input.
 * It accepts an id, label, value, setValue function, placeholder,
 * and additional HTML Input attributes.
 *
 * @returns JSX for a styled input element.
 */
export function Text({
	id,
	required,
	label,
	value,
	setValue,
	placeholder,
	...props
}: InputProps) {
	return (
		<div className="flex-1 space-y-2">
			<label
				data-slot="label"
				className="text-white text-sm leading-4 font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
				htmlFor={id}
			>
				{label}
			</label>

			<input
				data-slot="input"
				className="
                    bg-black border border-[#2a2627] text-white placeholder:text-gray-400/70 
                    flex 
                    h-9 w-full min-w-0 
                    rounded-md 
                    px-3 py-1 
                    text-sm 
                    shadow-xs 
                    transition-[color,box-shadow] 
                    outline-none file:inline-flex file:h-7 file:border-0 
                    disabled:pointer-events-none disabled:cursor-not-allowed 
                    disabled:opacity-50 focus-visible:border-ring 
                    focus-visible:ring-ring/50 focus-visible:ring-[3px] 
                "
				id={id}
				placeholder={placeholder}
				required={required}
				type="text"
				value={value}
				onChange={({ target }) => setValue(target.value)}
				{...props}
			/>
		</div>
	);
}
