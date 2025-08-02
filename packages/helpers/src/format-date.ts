/**
 * @description
 * Formats a date string into a more readable format.
 * The format is "Day, HH:MM" where Day is the full date in long
 * format and HH:MM is the time in 24-hour format.
 *
 * @param d - The date string to format. It should be a valid date string that can be parsed by the Date constructor.
 * @returns A formatted string representing the date and time.
 */
export function formatDate(d: string) {
	const date = new Date(d);

	const time = date.toLocaleTimeString(undefined, {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h24",
	});

	const day = date.toLocaleDateString(undefined, {
		dateStyle: "long",
	});

	return `${day}, ${time}`;
}
