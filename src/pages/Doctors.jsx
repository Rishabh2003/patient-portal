import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import DirectorySearch from "../components/DirectorySearch.jsx";
import { matchesDoctorSearch } from "../lib/directorySearch.js";
import { apiRequest } from "../lib/api.js";

// Loads the doctor directory and lets patients search through it.
export default function Doctors() {
	const { state } = useLocation();
	const [doctors, setDoctors] = useState([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);

	// Fetch the directory once when the page opens.
	useEffect(() => {
		let active = true;

		apiRequest("/doctors")
			.then((result) => {
				if (active) {
					setDoctors(result);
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

	// Filter the downloaded list as the patient types in the search box.
	const filteredDoctors = doctors.filter((doctor) => matchesDoctorSearch(doctor, searchQuery));

	return (
		<>
			<section aria-label="Doctor directory">
				{/* Tell the patient whether the list is loading or could not be fetched. */}
				{loading && <p>Loading doctors…</p>}
				{error && <p className="form-error" role="alert">{error}</p>}
				{!loading && !error && doctors.length === 0 && (
					<p>No doctor accounts have been registered yet.</p>
				)}
				{!loading && !error && doctors.length > 0 && (
					<>
						<DirectorySearch
							entity="doctors"
							query={searchQuery}
							onQueryChange={setSearchQuery}
							matchCount={filteredDoctors.length}
							totalCount={doctors.length}
							placeholder="Name, email, or specialization"
						/>
						{filteredDoctors.length === 0 ? (
							<p>No doctors match "{searchQuery.trim()}".</p>
						) : (
							<div className="portal-grid">
								{/* Keep each doctor's link connected to their details page. */}
								{filteredDoctors.map((doctor) => (
									<article className="portal-card" key={doctor.id}>
										<h2>
											<Link to={`/doctors/${doctor.id}`} state={state}>
												Dr. {doctor.firstName} {doctor.lastName}
											</Link>
										</h2>
										<p><strong>Specialization:</strong> {doctor.specialization || "Not provided"}</p>
										<p>{doctor.email}</p>
										<Link to={`/doctors/${doctor.id}`} state={state}>View doctor information</Link>
									</article>
								))}
							</div>
						)}
					</>
				)}
			</section>
		</>
	);
}
