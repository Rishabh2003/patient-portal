import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { saveSessionUser } from "../lib/auth.js";
import { apiRequest } from "../lib/api.js";
import "./Login.css";

// Signs the selected kind of user in and sends them to their portal.
export default function Login() {
	const navigate = useNavigate();
	const [error, setError] = useState("");
	const [role, setRole] = useState("PATIENT");

	async function handleSubmit(event) {
		// Let React handle the form instead of doing a full browser reload.
		event.preventDefault();
		setError("");

		// FormData reads the values the user typed into the form.
		const formData = new FormData(event.currentTarget);
		try {
			// Ask the API to check the email/phone, password, and selected role.
			const result = await apiRequest("/auth/login", {
				method: "POST",
				body: {
					identifier: formData.get("identifier"),
					password: formData.get("password"),
					role,
				},
			});
			// Keep the returned account and token so protected pages know who signed in.
			saveSessionUser(result.user, result.token);
			// Patients and doctors start at different dashboard pages.
			navigate(role === "DOCTOR" ? "/doctor-dashboard" : "/dashboard", {
				state: { user: result.user },
			});
		} catch (submitError) {
			// Show the reason the API could not sign the user in.
			setError(submitError.message);
		}
	}

	return (
		<main className="login-page">
			<section className="login-card">
				<h1>{role === "DOCTOR" ? "Doctor Login" : "Patient Login"}</h1>

				<form onSubmit={handleSubmit}>
					<fieldset className="role-selector">
						<legend>Sign in as</legend>
						<label>
							<input
								className="role-option"
								type="radio"
								name="role"
								value="PATIENT"
								checked={role === "PATIENT"}
								onChange={() => setRole("PATIENT")}
							/>
							Patient
						</label>
						<label>
							<input
								className="role-option"
								type="radio"
								name="role"
								value="DOCTOR"
								checked={role === "DOCTOR"}
								onChange={() => setRole("DOCTOR")}
							/>
							Doctor
						</label>
					</fieldset>

					<label htmlFor="identifier">
						{role === "PATIENT" ? "Email or phone number" : "Email address"}
					</label>
					<input
						id="identifier"
						name="identifier"
						type="text"
						autoComplete="username"
						required
					/>

					<label htmlFor="password">Password</label>
					<input id="password" name="password" type="password" autoComplete="current-password" required />

					<button type="submit">Login</button>
					{error && <p className="form-error" role="alert">{error}</p>}
				</form>

				<p>
					If you don't have an account yet, register first, then return here to sign in.{" "}
					<Link className="auth-link" to={`/register?role=${role.toLowerCase()}`}>
						Register as {role === "DOCTOR" ? "a doctor" : "a patient"}
					</Link>
				</p>
			</section>
		</main>
	);
}
