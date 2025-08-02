/* ---------- External ---------- */
import { useRef, useEffect, type InputHTMLAttributes } from "react";

/* ---------- UI ---------- */
import { Assets } from "..";

/* ---------- Interfaces ---------- */
interface InputTagProps extends InputHTMLAttributes<HTMLInputElement> {
	tags: string[];
	setTags: React.Dispatch<React.SetStateAction<string[]>>;
	label: string;
}

/* ---------- JSX ---------- */
/**
 * @description
 * Tag component for managing a list of tags.
 * It allows users to add tags by typing and pressing Enter,
 * and remove tags by clicking on a close icon.
 *
 * @returns JSX for a tag input field with a list of tags.
 */
export function Tag({ tags, setTags, placeholder, label, id }: InputTagProps) {
	const ref = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!ref.current) return;

		const handleKeyDown = (e: KeyboardEvent) => {
			if (!ref.current) return;

			const tag = ref.current.value.trim();

			if (e.key === "Backspace" && !tag && tags.length > 0) {
				setTags((prev) => prev.slice(0, -1));
				return;
			}

			if (e.key !== "Enter") return;
			e.preventDefault();
			if (!tag) return;
			(e.target as HTMLInputElement).value = "";

			if (tags.includes(tag)) return;
			setTags((prev) => [...prev, tag]);
		};

		const controller = new AbortController();
		ref.current.addEventListener("keydown", handleKeyDown, {
			signal: controller.signal,
		});

		return () => {
			controller.abort();
		};
	}, [tags, setTags]);

	return (
		<div className="flex flex-col flex-1 space-y-2">
			<label
				data-slot="label"
				className="text-white text-sm leading-4 font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
				htmlFor={id}
			>
				{label}
			</label>

			<div
				className="
                bg-black border border-[#2a2627]
                  flex flex-wrap items-center gap-2
                  px-3 py-1
                  min-h-9 w-full min-w-0
                  rounded-md
                "
			>
				{tags.map((t) => (
					<span
						key={t}
						className="
                            flex items-center gap-1
                            leading-normal
                            text-white
                            transition-all  
                            disabled:cursor-not-allowed disabled:opacity-50 
                            border-solid cursor-default animate-fadeIn 
                            relative bg-background 
                            border border-[#2a2627] hover:bg-background 
                            rounded-md font-medium text-xs p-2 pb-1.5
                        "
					>
						{t}

						<Assets.Close
							className="opacity-50 cursor-pointer"
							onClick={() => setTags((curr) => curr.filter((tag) => tag !== t))}
						/>
					</span>
				))}

				<input
					className="
                        bg-transparent border border-none text-white placeholder:text-gray-400/70 
                        flex 
                        h-9 w-full min-w-0 
                        rounded-md  
                        text-sm 
                        shadow-xs 
                        transition-[color,box-shadow] 
                        outline-none
                    "
					id={id}
					placeholder={placeholder}
					type="text"
					ref={ref}
				/>
			</div>
		</div>
	);
}
