import { useEffect, useState } from "react";
import DoctorProfileForm from "../components/doctors/DoctorProfileForm.jsx";
import { getSessionToken, saveSessionUser } from "../lib/auth.js";
import { apiRequest } from "../lib/api.js";

const emptyValues = {
	fullName: "",
	email: "",
	specialization: "",
	licenseNumber: "",
};

// Convert the API's separate name parts into values the form can edit.
function getProfileValues(profile) {
	return {
		fullName: [profile.firstName, profile.lastName].filter(Boolean).join(" "),
		email: profile.email || "",
		specialization: profile.specialization || "",
		licenseNumber: profile.licenseNumber || "",
	};
}

// Loads and saves the signed-in doctor's professional details.
export default function DoctorProfile() {
	const [profile, setProfile] = useState(null);
	const [values, setValues] = useState(emptyValues);
	const [editing, setEditing] = useState(false);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	// Ask the API for the signed-in doctor's profile when this page opens.
	useEffect(() => {
		let active = true;
		apiRequest("/profile")
			.then((result) => {
				if (active) {
					setProfile(result);
					setValues(getProfileValues(result));
					setLoading(false);
				}
			})
			.catch((requestError) => {
				if (active) {
					setError(requestError.message);
					setLoading(false);
				}
			});
		return () => {
			active = false;
		};
	}, []);

	// Update the one form value that the user just changed.
	function handleChange(event) {
		const { name, value } = event.target;
		setValues((current) => ({ ...current, [name]: value }));
	}

	async function handleSubmit(event) {
		// Stop the browser from reloading the page for a form submission.
		event.preventDefault();
		setError("");
		setNotice("");
		setSaving(true);
		try {
			const updatedProfile = await apiRequest("/profile/doctor", {
				method: "PUT",
				body: values,
			});
			// Show the saved information immediately without reloading.
			setProfile(updatedProfile);
			setValues(getProfileValues(updatedProfile));
			setEditing(false);
			const token = getSessionToken();
			if (token) {
				// Keep the stored session copy in sync with the edited name and email.
				saveSessionUser(updatedProfile, token);
			}
			setNotice("Your doctor profile has been saved.");
		} catch (saveError) {
			setError(saveError.message);
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
			{/* Display loading, error, and saved messages near the profile. */}
			{loading && <p>Loading your profile…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{notice && <p role="status">{notice}</p>}

			{profile && (
				<section className="portal-card">
					<div className="section-heading">
						<h2>{profile.firstName} {profile.lastName}</h2>
						{!editing && (
							<button type="button" onClick={() => { setError(""); setNotice(""); setEditing(true); }}>
								Edit profile
							</button>
						)}
					</div>

					{editing ? (
						<DoctorProfileForm
							values={values}
							saving={saving}
							onSubmit={handleSubmit}
							onChange={handleChange}
							onCancel={() => { setValues(getProfileValues(profile)); setEditing(false); }}
						/>
					) : (
						<dl className="profile-details">
							<div><dt>Email</dt><dd>{profile.email}</dd></div>
							<div><dt>Specialization</dt><dd>{profile.specialization || "Not provided"}</dd></div>
							<div><dt>License number</dt><dd>{profile.licenseNumber || "Not provided"}</dd></div>
						</dl>
					)}
				</section>
			)}
		</>
	);
}
