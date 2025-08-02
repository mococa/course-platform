import { useEffect, useRef } from "react";

/**
 * @description
 * This hook is used to close a component when a click occurs outside of it or when the Escape key is pressed.
 * It returns a ref that should be attached to the component that needs to close on outside click.
 *
 * @param setClose - A state setter function that will be called to close the component.
 * @returns A ref that should be attached to the component that needs to close on outside click.
 */
export function useCloseOnOutsideClick<T extends HTMLElement = HTMLDivElement>(
	setClose: React.Dispatch<React.SetStateAction<boolean>>,
) {
	const ref = useRef<T>(null);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (!ref.current) return;
			if (ref.current.contains(event.target as Node)) return;
			setClose(false);
		}

		function handleEscape(event: KeyboardEvent) {
			if (event.key === "Escape") setClose(false);
		}

		const controller = new AbortController();
		const options = { signal: controller.signal };

		document.addEventListener("click", handleClickOutside, options);
		document.addEventListener("keydown", handleEscape, options);

		return () => controller.abort();
	}, [setClose]);

	return ref;
}
