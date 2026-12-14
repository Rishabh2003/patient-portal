import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import DirectorySearch from "../components/DirectorySearch.jsx";
import PatientCard from "../components/patients/PatientCard.jsx";
import { apiRequest } from "../lib/api.js";
import { getSessionUser } from "../lib/auth.js";
import { matchesPatientSearch } from "../lib/directorySearch.js";

// Lists patients doctors can claim and patients assigned to other doctors.
export default function DoctorDashboard() {
	const { state } = useLocation();
	const user = getSessionUser() || state?.user;
	const [patients, setPatients] = useState([]);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);
	const [savingPatientId, setSavingPatientId] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");

	// Ask the API for the patient list when this page first opens.
	useEffect(() => {
		let active = true;

		apiRequest("/patients/directory")
			.then((result) => {
				if (active) {
					setPatients(result);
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

	async function assignPatient(patient) {
		// Mark the chosen patient as busy while the API saves the assignment.
		setError("");
		setSavingPatientId(patient.id);
		try {
			const result = await apiRequest(`/patients/${encodeURIComponent(patient.id)}/assignment`, {
				method: "PUT",
			});
			// Replace the old card data with the assignment returned by the API.
			setPatients((current) => current.map((item) => (
				item.id === patient.id ? result : item
			)));
		} catch (requestError) {
			setError(requestError.message);
		} finally {
			setSavingPatientId(null);
		}
	}

	// Search the same list, then divide matches by their assignment status.
	const filteredPatients = patients.filter((patient) => matchesPatientSearch(patient, searchQuery));
	const availablePatients = filteredPatients.filter((patient) => !patient.assignedDoctorId);
	const otherDoctorsPatients = filteredPatients.filter((patient) => (
		patient.assignedDoctorId && patient.assignedDoctorId !== user?.id
	));
	const myAssignedPatients = filteredPatients.filter((patient) => patient.assignedDoctorId === user?.id);

	function renderPatientCards(patientList, actionForPatient) {
		// Put the requested patients into the same reusable card layout.
		return (
			<div className="portal-grid">
				{patientList.map((patient) => (
					<PatientCard
						key={patient.id}
						patient={patient}
						state={state}
						headingLevel="h3"
						showAssignedDoctor
					>
						{actionForPatient(patient)}
					</PatientCard>
				))}
			</div>
		);
	}

	return (
		<>
			{/* Show the loading state and any API error before listing patients. */}
			{loading && <p>Loading patients…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{!loading && !error && patients.length === 0 && (
				<p>No patient accounts have been registered yet.</p>
			)}
			{!loading && patients.length > 0 && (
				<>
					<DirectorySearch
						entity="patients"
						query={searchQuery}
						onQueryChange={setSearchQuery}
						matchCount={filteredPatients.length}
						totalCount={patients.length}
						placeholder="Name, email, phone, problem category, or condition"
					/>
					{filteredPatients.length === 0 ? (
						<p>No patients match "{searchQuery.trim()}".</p>
					) : (
						<>
							{myAssignedPatients.length > 0 && (
								<p>
									{myAssignedPatients.length} matching patient{myAssignedPatients.length === 1 ? " is" : "s are"} already assigned to you.{" "}
									<Link to="/assigned-patients" state={state}>View assigned patients</Link>.
								</p>
							)}
							<section aria-labelledby="available-heading">
								<h2 id="available-heading">Available patients</h2>
								{availablePatients.length === 0 ? (
									<p>There are no unassigned patients available.</p>
								) : renderPatientCards(availablePatients, (patient) => (
									<button
										type="button"
										disabled={savingPatientId === patient.id}
										onClick={() => assignPatient(patient)}
									>
										{savingPatientId === patient.id ? "Assigning…" : "Assign to me"}
									</button>
								))}
							</section>

							{otherDoctorsPatients.length > 0 && (
								<section aria-labelledby="other-assigned-heading">
									<h2 id="other-assigned-heading">Assigned to another doctor</h2>
									{renderPatientCards(otherDoctorsPatients, () => null)}
								</section>
							)}
						</>
					)}
				</>
			)}
		</>
	);
}
