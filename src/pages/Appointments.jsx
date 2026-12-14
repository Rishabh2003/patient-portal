import { Link, useLocation } from "react-router-dom";

// Shows the patient's upcoming and past appointment sections.
function Appointments() {
	const { state } = useLocation();

	return (
		<>
			{/* There is no booking feature yet, so show the current empty state. */}
			<section className="portal-card">
				<h2>Upcoming appointments</h2>
				<p>You don't have any appointments scheduled.</p>
				<p>When an appointment is booked, its date, time, and doctor will appear here.</p>
				<Link to="/doctors" state={state}>Browse doctors</Link>
			</section>

			<section className="portal-card">
				<h2>Past appointments</h2>
				<p>No past appointments to show.</p>
			</section>
		</>
	);
}

export default Appointments;