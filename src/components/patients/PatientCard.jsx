import { Link } from "react-router-dom";

// Shows a patient summary and lets the parent page add its own action button.
export default function PatientCard({
	patient,
	state,
	headingLevel = "h2",
	showPhone = false,
	showAssignedDoctor = false,
	children,
}) {
	// React lets us choose the heading size while reusing the same card.
	const Heading = headingLevel;

	return (
		<article className="portal-card">
			<Heading>
				<Link to={`/patients/${patient.id}`} state={state}>
					{patient.firstName} {patient.lastName}
				</Link>
			</Heading>
			<p><strong>Email:</strong> {patient.email}</p>
			<p><strong>Problem category:</strong> {patient.problemCategory || "General Medicine / Unspecified"}</p>
			<p><strong>Medical conditions:</strong> {patient.medicalConditions || "Not provided"}</p>
			{showPhone && patient.phone && <p><strong>Phone:</strong> {patient.phone}</p>}
			{showAssignedDoctor && patient.assignedDoctorName && (
				<p><strong>Assigned to:</strong> {patient.assignedDoctorName}</p>
			)}
			<div className="portal-card-actions">
				<Link to={`/patients/${patient.id}`} state={state}>View patient information</Link>
				{children}
			</div>
		</article>
	);
}
