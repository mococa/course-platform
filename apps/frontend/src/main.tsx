import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../tailwind.css";
import { AppProvider } from "./contexts/AppContext.tsx";
import { BrowserRouter, Route, Routes } from "react-router";
import { Course } from "./Course.tsx";
import { Home } from "./Home.tsx";

const root = document.getElementById("root");
if (!root) {
	throw new Error("Root element not found");
}

createRoot(root).render(
	<StrictMode>
		<AppProvider>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/courses/:slug" element={<Course />} />
				</Routes>
			</BrowserRouter>
		</AppProvider>
	</StrictMode>,
);
