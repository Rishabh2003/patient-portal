import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { saveSessionUser } from "../lib/auth.js";
import { apiRequest } from "../lib/api.js";
import "./Login.css";

// Creates a new patient or doctor account based on the chosen registration role.
function Register() {
	const navigate = useNavigate();
	const [error, setError] = useState("");
	const [searchParams] = useSearchParams();
	const role = searchParams.get("role") === "doctor" ? "DOCTOR" : "PATIENT";

	async function handleSubmit(event) {
		// Handle the form in React rather than reloading the browser page.
		event.preventDefault();
		setError("");

		const formData = new FormData(event.currentTarget);
		const password = formData.get("password");
		// Check both password boxes match before sending anything to the API.
		if (password !== formData.get("confirmPassword")) {
			setError("Passwords do not match.");
			return;
		}

		try {
			// Send only the fields needed for the selected type of account.
			const result = await apiRequest("/auth/register", {
				method: "POST",
				body: {
					fullName: formData.get("fullName"),
					email: formData.get("email"),
					password,
					role,
					phone: formData.get("phone"),
					specialization: formData.get("specialization"),
					licenseNumber: formData.get("licenseNumber"),
				},
			});
			// Save the new login and open the correct role's dashboard.
			saveSessionUser(result.user, result.token);
			navigate(role === "DOCTOR" ? "/doctor-dashboard" : "/dashboard", {
				state: { user: result.user },
			});
		} catch (submitError) {
			// Show validation or server errors beside the form.
			setError(submitError.message);
		}
	}

	return (
		<main className="login-page">
			<section className="login-card">
				<h1>Register as {role === "DOCTOR" ? "a Doctor" : "a Patient"}</h1>

				<form onSubmit={handleSubmit}>
					<label htmlFor="fullName">Full name</label>
					<input id="fullName" name="fullName" type="text" autoComplete="name" required />

					<label htmlFor="email">Email address</label>
					<input id="email" name="email" type="email" autoComplete="email" required />

					{role === "PATIENT" ? (
						<>
							<label htmlFor="phone">Phone number</label>
							<input id="phone" name="phone" type="tel" autoComplete="tel" required />
						</>
					) : (
						<>
							<label htmlFor="specialization">Specialization</label>
							<input id="specialization" name="specialization" type="text" required />

							<label htmlFor="licenseNumber">License number</label>
							<input id="licenseNumber" name="licenseNumber" type="text" required />
						</>
					)}

					<label htmlFor="password">Password</label>
					<input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />

					<label htmlFor="confirmPassword">Confirm password</label>
					<input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />

					<button type="submit">Register</button>
					{error && <p className="form-error" role="alert">{error}</p>}
				</form>
				<p>
					Already have an account?{" "}
					<Link className="auth-link" to="/">Sign in</Link>
				</p>
			</section>
		</main>
	);
}

export default Register;