// The date picker cannot choose a day after today.
const maxDateOfBirth = new Date().toISOString().slice(0, 10);

// Displays the patient's editable profile form; the page handles saving it.
export default function PatientProfileForm({ values, profile, saving, onSubmit, onChange, onCancel }) {
	return (
		<section className="portal-card">
			<h2>Edit patient information</h2>
			<form className="profile-form" onSubmit={onSubmit}>
				<label htmlFor="fullName">Full name *</label>
				<input id="fullName" name="fullName" autoComplete="name" value={values.fullName} onChange={onChange} required />

				<label htmlFor="dateOfBirth">Date of birth *</label>
				<input id="dateOfBirth" name="dateOfBirth" type="date" max={maxDateOfBirth} value={values.dateOfBirth} onChange={onChange} required />

				<label htmlFor="gender">Gender *</label>
				<select id="gender" name="gender" value={values.gender} onChange={onChange} required>
					<option value="">Select gender</option>
					<option value="Female">Female</option>
					<option value="Male">Male</option>
					<option value="Non-binary">Non-binary</option>
					<option value="Other">Other</option>
					<option value="Prefer not to say">Prefer not to say</option>
					<option value="Unspecified">Unspecified</option>
				</select>

				<label htmlFor="phone">Phone number *</label>
				<input id="phone" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={onChange} required />

				<label htmlFor="address">Address</label>
				<textarea id="address" name="address" autoComplete="street-address" value={values.address} onChange={onChange} rows="2" />

				<label htmlFor="emergencyContactName">Emergency contact name</label>
				<input id="emergencyContactName" name="emergencyContactName" value={values.emergencyContactName} onChange={onChange} />

				<label htmlFor="emergencyContactPhone">Emergency contact phone</label>
				<input id="emergencyContactPhone" name="emergencyContactPhone" type="tel" value={values.emergencyContactPhone} onChange={onChange} />

				<label htmlFor="bloodGroup">Blood group</label>
				<select id="bloodGroup" name="bloodGroup" value={values.bloodGroup} onChange={onChange}>
					<option value="">Select blood group</option>
					<option value="Unknown">Unknown</option>
					{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
						<option key={group} value={group}>{group}</option>
					))}
				</select>

				<label htmlFor="allergies">Allergies</label>
				<textarea id="allergies" name="allergies" value={values.allergies} onChange={onChange} rows="2" />

				<label htmlFor="currentMedications">Current medications</label>
				<textarea id="currentMedications" name="currentMedications" value={values.currentMedications} onChange={onChange} rows="2" />

				<label htmlFor="medicalConditions">Medical conditions</label>
				<textarea id="medicalConditions" name="medicalConditions" value={values.medicalConditions} onChange={onChange} rows="2" />

				<label htmlFor="problemCategory">Problem category</label>
				<input
					id="problemCategory"
					name="problemCategory"
					placeholder="e.g. Malaria, Asthma, Diabetes"
					value={values.problemCategory}
					onChange={onChange}
				/>

				<p>Email: {profile.email}</p>
				<p className="required-note">* Required information</p>
				<div className="profile-form-actions">
					<button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
					<button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
				</div>
			</form>
		</section>
	);
}
