import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { AppProvider } from "./contexts/AppContext.tsx";
import App from "./App.tsx";
import "../tailwind.css";
import { Course } from "./Course.tsx";

const root = document.getElementById("root");
if (!root) {
	throw new Error("Root element not found");
}

createRoot(root).render(
	<StrictMode>
		<BrowserRouter>
			<AppProvider>
				<Routes>
					<Route path="/" element={<App />} />
					<Route path="/courses/:slug" element={<Course />} />
				</Routes>
			</AppProvider>
		</BrowserRouter>
	</StrictMode>,
);
