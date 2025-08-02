import type { Config } from "tailwindcss";

const content: Config["content"] = [];

const plugins: Config["plugins"] = [];

const fontFamily: Config["theme"]["fontFamily"] = {
	inter: ["Inter", "sans-serif"],
	poppins: ["Poppins", "sans-serif"],
};

export default {
	content,
	plugins,
	theme: {
		extend: {
			fontFamily,
			colors: {
				accent: "#BC2D77",
			},
		},
	},
} as Config;
