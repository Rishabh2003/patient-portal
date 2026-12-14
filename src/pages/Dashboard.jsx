import { Link, useLocation } from "react-router-dom";

// Gives the patient quick links to the main areas of the portal.
export default function Dashboard() {
	const { state } = useLocation();

	return (
		<>
			{/* Each card is a shortcut to one patient portal section. */}
			<section className="portal-grid" aria-label="Patient portal sections">
				<article className="portal-card">
					<h2>Appointments</h2>
					<p>No appointments are scheduled yet.</p>
					<Link to="/appointments" state={state}>View appointment details</Link>
				</article>

				<article className="portal-card">
					<h2>Doctors</h2>
					<p>Browse the demo care team and their specialties.</p>
					<Link to="/doctors" state={state}>View doctor details</Link>
				</article>

				<article className="portal-card">
					<h2>Profile</h2>
					<p>Review your patient profile information.</p>
					<Link to="/profile" state={state}>View profile details</Link>
				</article>
			</section>
		</>
	);
}