import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getSessionUser } from "../lib/auth.js";

// Protects a group of pages so only the right signed-in role can open them.
export default function RequireAuth({ role }) {
	const location = useLocation();
	const user = getSessionUser();

	// Send signed-out visitors to login and remember where they were going.
	if (!user) {
		return <Navigate to="/" replace state={{ from: location }} />;
	}

	// Send a signed-in user to their own home page if their role is wrong.
	if (user.role !== role) {
		const home = user.role === "DOCTOR" ? "/doctor-dashboard" : "/dashboard";
		return <Navigate to={home} replace state={{ user }} />;
	}

	// Refresh route state with the trusted session user when it is missing or stale.
	if (
		location.state?.user?.id !== user.id ||
		location.state?.user?.role !== user.role
	) {
		return <Navigate to={location.pathname} replace state={{ user }} />;
	}

	// Render the protected page nested inside this guard.
	return <Outlet />;
}
