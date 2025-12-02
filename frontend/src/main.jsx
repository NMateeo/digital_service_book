import "./styles/globals.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "./components/LoginPage/LoginPage";
import { VehicleDetailsPage } from "./components/VehicleDetailsPage/VehicleDetailsPage";
import { VehcilesPage } from "./components/VehiclesPage/VehiclesPage";
import { RegisterPage } from "./components/RegisterPage/RegisterPage";

const router = createBrowserRouter([
	{
		path: "/",
		element: <App />,
	},
	{
		path: "/logowanie",
		element: <LoginPage />,
	},
	{
		path: "/pojazdy",
		element: <VehcilesPage />,
	},
	{
		path: "/pojazdy/:id",
		element: <VehicleDetailsPage />,
	},
	{
		path: "/rejestracja",
		element: <RegisterPage />,
	},
]);

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<RouterProvider router={router}></RouterProvider>
	</StrictMode>
);
