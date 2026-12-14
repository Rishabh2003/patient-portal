import { useEffect, useState } from "react";
import PatientProfileForm from "../components/patients/PatientProfileForm.jsx";
import SharedDoctorNotes from "../components/patients/SharedDoctorNotes.jsx";
import { apiRequest } from "../lib/api.js";

const emptyProfile = {
	fullName: "",
	dateOfBirth: "",
	gender: "",
	phone: "",
	address: "",
	emergencyContactName: "",
	emergencyContactPhone: "",
	bloodGroup: "",
	allergies: "",
	currentMedications: "",
	medicalConditions: "",
	problemCategory: "",
};

const profileFields = [
	["Full name", "fullName"],
	["Date of birth", "dateOfBirth"],
	["Gender", "gender"],
	["Phone number", "phone"],
	["Address", "address"],
	["Emergency contact name", "emergencyContactName"],
	["Emergency contact phone", "emergencyContactPhone"],
	["Blood group", "bloodGroup"],
	["Allergies", "allergies"],
	["Current medications", "currentMedications"],
	["Medical conditions", "medicalConditions"],
	["Problem category", "problemCategory"],
];

// Turn an API profile into the values shown in the patient form.
function getProfileValues(profile) {
	return {
		fullName: [profile.firstName, profile.lastName].filter(Boolean).join(" "),
		dateOfBirth: profile.dateOfBirth || "",
		gender: profile.gender || "",
		phone: profile.phone || "",
		address: profile.address || "",
		emergencyContactName: profile.emergencyContactName || "",
		emergencyContactPhone: profile.emergencyContactPhone || "",
		bloodGroup: profile.bloodGroup || "",
		allergies: profile.allergies || "",
		currentMedications: profile.currentMedications || "",
		medicalConditions: profile.medicalConditions || "",
		problemCategory: profile.problemCategory || "",
	};
}

// Loads the patient's details and any doctor notes shared with them.
export default function Profile() {
	const [profile, setProfile] = useState(null);
	const [sharedNotes, setSharedNotes] = useState([]);
	const [values, setValues] = useState(emptyProfile);
	const [editing, setEditing] = useState(false);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	// Get the profile and shared notes together when the page opens.
	useEffect(() => {
		let active = true;
		Promise.all([
			apiRequest("/profile"),
			apiRequest("/profile/shared-notes"),
		])
			.then(([profileResult, sharedNotesResult]) => {
				if (active) {
					setProfile(profileResult);
					setValues(getProfileValues(profileResult));
					setSharedNotes(sharedNotesResult);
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

	// Update the form as the patient types.
	function handleChange(event) {
		const { name, value } = event.target;
		setValues((current) => ({ ...current, [name]: value }));
	}

	async function handleSubmit(event) {
		// Keep the browser on this page and reset old messages before saving.
		event.preventDefault();
		setError("");
		setNotice("");
		setSaving(true);
		try {
			// Send the edited values to the API to be checked and stored.
			const updatedProfile = await apiRequest("/profile/patient", {
				method: "PUT",
				body: {
					...values,
					...(values.medicalConditions !== profile.medicalConditions &&
						values.problemCategory === profile.problemCategory
						? { problemCategory: undefined }
						: {}),
				},
			});
			// Update what is shown so it matches the saved profile.
			setProfile(updatedProfile);
			setValues(getProfileValues(updatedProfile));
			setEditing(false);
			setNotice("Your profile has been saved.");
		} catch (saveError) {
			setError(saveError.message);
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
			{/* Show loading and save messages before the profile content. */}
			{loading && <p>Loading your profile…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{notice && <p role="status">{notice}</p>}

			{profile && !editing && (
				<>
					<section className="portal-card">
						<h2>Patient information</h2>
						<dl className="profile-details">
							{profileFields.map(([label, key]) => (
								<div key={key}>
									<dt>{label}{["fullName", "dateOfBirth", "gender", "phone"].includes(key) ? " *" : ""}</dt>
									<dd>{values[key] || "Not provided"}</dd>
								</div>
							))}
							<div><dt>Email</dt><dd>{profile.email}</dd></div>
						</dl>
						<p className="required-note">* Required information</p>
						<button type="button" onClick={() => { setError(""); setNotice(""); setEditing(true); }}>
							Edit profile
						</button>
					</section>

					<SharedDoctorNotes notes={sharedNotes} />
				</>
			)}

			{profile && editing && (
				<PatientProfileForm
					values={values}
					profile={profile}
					saving={saving}
					onSubmit={handleSubmit}
					onChange={handleChange}
					onCancel={() => { setValues(getProfileValues(profile)); setEditing(false); }}
				/>
			)}
		</>
	);
}
