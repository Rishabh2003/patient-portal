import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../lib/api.js";

// Loads and displays one doctor's public profile.
export default function DoctorDetails() {
	const { id } = useParams();
	const [doctor, setDoctor] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);

	// The id comes from the current URL, for example /doctors/12.
	useEffect(() => {
		let active = true;

		apiRequest(`/doctors/${encodeURIComponent(id)}`)
			.then((result) => {
				if (active) {
					setDoctor(result);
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

	return (
		<>
			{/* Display progress or an error while the doctor profile is being loaded. */}
			{loading && <p>Loading doctor information…</p>}
			{error && <p className="form-error" role="alert">{error}</p>}
			{doctor && (
				<section className="portal-card">
					<h2>Dr. {doctor.firstName} {doctor.lastName}</h2>
					<dl className="profile-details">
						<div><dt>Specialization</dt><dd>{doctor.specialization || "Not provided"}</dd></div>
						<div><dt>License number</dt><dd>{doctor.licenseNumber || "Not provided"}</dd></div>
						<div><dt>Email</dt><dd><a href={`mailto:${doctor.email}`}>{doctor.email}</a></dd></div>
					</dl>
				</section>
			)}
		</>
	);
}
