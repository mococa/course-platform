import Theme from "@course/theme";
import { dirname, join } from "path";

/** @type {typeof Theme} */
export default {
	content: [
		"./src/*.tsx",
		"./src/**/*.tsx",
		join(dirname(require.resolve("@course/ui")), "./**/*.tsx"),
	],
	presets: [Theme],
};
