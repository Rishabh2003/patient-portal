import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DoctorNotesSection from "../components/patients/DoctorNotesSection.jsx";
import PatientInformationCard from "../components/patients/PatientInformationCard.jsx";
import { apiRequest } from "../lib/api.js";

// Put the API's profile fields into the names expected by the edit form.
function getPatientValues(patient) {
	return {
		fullName: [patient.firstName, patient.lastName].filter(Boolean).join(" "),
		dateOfBirth: patient.dateOfBirth || "",
		gender: patient.gender || "",
		phone: patient.phone || "",
		address: patient.address || "",
		emergencyContactName: patient.emergencyContactName || "",
		emergencyContactPhone: patient.emergencyContactPhone || "",
		bloodGroup: patient.bloodGroup || "",
		allergies: patient.allergies || "",
		currentMedications: patient.currentMedications || "",
		medicalConditions: patient.medicalConditions || "",
		problemCategory: patient.problemCategory || "",
	};
}

// Loads one patient's profile and lets a doctor edit it and manage notes.
export default function PatientDetails() {
	const { id } = useParams();
	const [patient, setPatient] = useState(null);
	const [notes, setNotes] = useState([]);
	const [values, setValues] = useState({});
	const [dirtyFields, setDirtyFields] = useState(new Set());
	const [editingPatient, setEditingPatient] = useState(false);
	const [loading, setLoading] = useState(true);
	const [savingPatient, setSavingPatient] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	// Load this patient's details and doctor notes together.
	useEffect(() => {
		let active = true;

		Promise.all([
			apiRequest(`/patients/${encodeURIComponent(id)}`),
			apiRequest(`/patients/${encodeURIComponent(id)}/notes`),
		])
			.then(([patientResult, notesResult]) => {
				if (active) {
					setPatient(patientResult);
					setValues(getPatientValues(patientResult));
					setNotes(notesResult);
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
	}, [id]);

	// Save changed field values and remember which fields were edited.
	function handlePatientChange(event) {
		const { name, value } = event.target;
		setValues((current) => ({ ...current, [name]: value }));
		setDirtyFields((current) => new Set(current).add(name));
	}

	async function handlePatientSave(event) {
		// Prevent a full-page form reload and clear messages from earlier attempts.
		event.preventDefault();
		setError("");
		setNotice("");
		setSavingPatient(true);
		try {
			// Send only fields the doctor changed, leaving the others untouched.
			const input = Object.fromEntries(
				[...dirtyFields].map((field) => [field, values[field]]),
			);
			const updatedPatient = await apiRequest(`/patients/${encodeURIComponent(id)}`, {
				method: "PATCH",
				body: input,
			});
			// Replace local data with the version the server saved.
			setPatient(updatedPatient);
			setValues(getPatientValues(updatedPatient));
			setDirtyFields(new Set());
			setEditingPatient(false);
			setNotice("Patient information has been updated.");
		} catch (saveError) {
			setError(saveError.message);
		} finally {
			setSavingPatient(false);
		}
	}

	// Put the form back to its saved values if the doctor cancels editing.
	function cancelPatientEdit() {
		setValues(getPatientValues(patient));
		setDirtyFields(new Set());
		setEditingPatient(false);
	}

	return (
		<>
			{/* Explain whether patient information is loading or failed to load. */}
			{loading && <p>Loading patient information…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{notice && <p role="status">{notice}</p>}
			{patient && (
				<>
					<PatientInformationCard
						patient={patient}
						values={values}
						editing={editingPatient}
						dirtyFields={dirtyFields}
						saving={savingPatient}
						onEdit={() => { setError(""); setNotice(""); setEditingPatient(true); }}
						onChange={handlePatientChange}
						onSubmit={handlePatientSave}
						onCancel={cancelPatientEdit}
					/>
					<DoctorNotesSection patientId={id} notes={notes} setNotes={setNotes} />
				</>
			)}
		</>
	);
}
