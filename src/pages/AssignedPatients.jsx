import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import DirectorySearch from "../components/DirectorySearch.jsx";
import PatientCard from "../components/patients/PatientCard.jsx";
import { getSessionUser } from "../lib/auth.js";
import { apiRequest } from "../lib/api.js";
import { matchesPatientSearch } from "../lib/directorySearch.js";

// Shows the current doctor's assigned patients and lets them unassign a patient.
export default function AssignedPatients() {
	const { state } = useLocation();
	const user = getSessionUser() || state?.user;
	const [patients, setPatients] = useState([]);
	const [loading, setLoading] = useState(true);
	const [savingPatientId, setSavingPatientId] = useState(null);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [searchQuery, setSearchQuery] = useState("");

	// Load the doctor-patient list, then keep only this doctor's assignments.
	useEffect(() => {
		let active = true;

		apiRequest("/patients/directory")
			.then((result) => {
				if (active) {
					setPatients(result.filter((patient) => patient.assignedDoctorId === user?.id));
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
	}, [user?.id]);

	async function unassignPatient(patient) {
		// Clear old messages and mark the selected card as busy.
		setError("");
		setNotice("");
		setSavingPatientId(patient.id);
		try {
			const result = await apiRequest(`/patients/${encodeURIComponent(patient.id)}/assignment`, {
				method: "DELETE",
			});
			if (!result.success) {
				throw new Error("This patient is no longer assigned to you. Refresh the page to see the latest assignment.");
			}
			// Remove the patient from this page after the server confirms the change.
			setPatients((current) => current.filter((item) => item.id !== patient.id));
			setNotice(`${patient.firstName} ${patient.lastName} is now available for another doctor to assign.`);
		} catch (requestError) {
			setError(requestError.message);
		} finally {
			setSavingPatientId(null);
		}
	}

	// Search the already-assigned list without making another API request.
	const filteredPatients = patients.filter((patient) => matchesPatientSearch(patient, searchQuery));

	return (
		<>
			{/* Show separate loading, error, and success messages. */}
			{loading && <p>Loading assigned patients…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{notice && <p role="status">{notice}</p>}
			{!loading && !error && patients.length === 0 && (
				<p>You do not have any assigned patients yet. Choose an available patient from the Patients page.</p>
			)}
			{patients.length > 0 && (
				<DirectorySearch
					entity="patients"
					query={searchQuery}
					onQueryChange={setSearchQuery}
					matchCount={filteredPatients.length}
					totalCount={patients.length}
					placeholder="Name, email, phone, problem category, or condition"
				/>
			)}
			{patients.length > 0 && filteredPatients.length === 0 && (
				<p>No assigned patients match "{searchQuery.trim()}".</p>
			)}
			{filteredPatients.length > 0 && (
				<div className="portal-grid">
					{/* Each card shares the same summary UI used by the main patient list. */}
					{filteredPatients.map((patient) => (
						<PatientCard key={patient.id} patient={patient} state={state} showPhone>
							<button
								type="button"
								className="secondary-button"
								disabled={savingPatientId === patient.id}
								onClick={() => unassignPatient(patient)}
							>
								{savingPatientId === patient.id ? "Updating…" : "Unassign"}
							</button>
						</PatientCard>
					))}
				</div>
			)}
		</>
	);
}
