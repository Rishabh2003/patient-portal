import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearSessionUser } from "../lib/auth.js";
import { apiRequest } from "../lib/api.js";

// Ends the server session, then removes the browser's saved login.
export default function LogoutLink() {
	const navigate = useNavigate();
	const [error, setError] = useState("");

	async function handleLogout(event) {
		// Stop the link from navigating before the server signs the user out.
		event.preventDefault();
		setError("");
		try {
			// Tell the API to make this session token unusable.
			await apiRequest("/auth/logout", { method: "POST" });
			// Remove local login details only after the API confirms logout.
			clearSessionUser();
			navigate("/");
		} catch (logoutError) {
			// Keep the user informed if the server could not end the session.
			setError(`Could not end the session: ${logoutError.message}`);
		}
	}

	return (
		<>
			<Link to="/" onClick={handleLogout}>Log out</Link>
			{error && <span className="form-error" role="alert">{error}</span>}
		</>
	);
}
