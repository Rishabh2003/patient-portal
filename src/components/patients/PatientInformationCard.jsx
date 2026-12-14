// These pairs connect each readable label to the matching saved profile field.
const patientFields = [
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
// Prevent the date picker from allowing a birthday in the future.
const maxDateOfBirth = new Date().toISOString().slice(0, 10);

// Shows patient information, or the same information as editable form fields.
export default function PatientInformationCard({
	patient,
	values,
	editing,
	dirtyFields,
	saving,
	onEdit,
	onChange,
	onSubmit,
	onCancel,
}) {
	return (
		<section className="portal-card">
			<div className="section-heading">
				<h2>{patient.firstName} {patient.lastName}</h2>
				{!editing && (
					<button type="button" onClick={onEdit}>Edit patient information</button>
				)}
			</div>

			{!editing ? (
				<dl className="profile-details">
					<div><dt>Date of birth</dt><dd>{patient.dateOfBirth || "Not provided"}</dd></div>
					<div><dt>Gender</dt><dd>{patient.gender || "Not provided"}</dd></div>
					<div><dt>Phone number</dt><dd>{patient.phone ? <a href={`tel:${patient.phone}`}>{patient.phone}</a> : "Not provided"}</dd></div>
					<div><dt>Email</dt><dd><a href={`mailto:${patient.email}`}>{patient.email}</a></dd></div>
					<div><dt>Address</dt><dd>{patient.address || "Not provided"}</dd></div>
					<div><dt>Emergency contact</dt><dd>{patient.emergencyContactName || "Not provided"}{patient.emergencyContactPhone ? ` — ${patient.emergencyContactPhone}` : ""}</dd></div>
					<div><dt>Blood group</dt><dd>{patient.bloodGroup || "Not provided"}</dd></div>
					<div><dt>Allergies</dt><dd>{patient.allergies || "Not provided"}</dd></div>
					<div><dt>Current medications</dt><dd>{patient.currentMedications || "Not provided"}</dd></div>
					<div><dt>Medical conditions</dt><dd>{patient.medicalConditions || "Not provided"}</dd></div>
					<div><dt>Problem category</dt><dd>{patient.problemCategory || "General Medicine / Unspecified"}</dd></div>
				</dl>
			) : (
				<form className="profile-form" onSubmit={onSubmit}>
					{patientFields.map(([label, key]) => (
						<div className="profile-field" key={key}>
							<label htmlFor={`patient-${key}`}>{label}</label>
							{key === "gender" ? (
								<select id={`patient-${key}`} name={key} value={values[key] || ""} onChange={onChange}>
									<option value="">Select gender</option>
									{["Female", "Male", "Non-binary", "Other", "Prefer not to say", "Unspecified"].map((gender) => (
										<option key={gender} value={gender}>{gender}</option>
									))}
								</select>
							) : key === "bloodGroup" ? (
								<select id={`patient-${key}`} name={key} value={values[key] || ""} onChange={onChange}>
									<option value="">Select blood group</option>
									<option value="Unknown">Unknown</option>
									{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
										<option key={group} value={group}>{group}</option>
									))}
								</select>
							) : ["address", "allergies", "currentMedications", "medicalConditions"].includes(key) ? (
								<textarea id={`patient-${key}`} name={key} rows="2" value={values[key] || ""} onChange={onChange} />
							) : (
								<input
									id={`patient-${key}`}
									name={key}
									type={key === "dateOfBirth" ? "date" : key.toLowerCase().includes("phone") ? "tel" : "text"}
									max={key === "dateOfBirth" ? maxDateOfBirth : undefined}
									value={values[key] || ""}
									onChange={onChange}
								/>
							)}
						</div>
					))}
					<p>Email: {patient.email} (not editable)</p>
					<div className="profile-form-actions">
						<button type="submit" disabled={saving || dirtyFields.size === 0}>
							{saving ? "Saving…" : "Save changes"}
						</button>
						<button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
					</div>
				</form>
			)}
		</section>
	);
}
