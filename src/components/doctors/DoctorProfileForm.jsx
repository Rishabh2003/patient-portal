// The page owns the data; this component only displays and edits the form.
export default function DoctorProfileForm({ values, saving, onSubmit, onChange, onCancel }) {
	return (
		<form className="profile-form" onSubmit={onSubmit}>
			<label htmlFor="doctor-full-name">Full name *</label>
			<input
				id="doctor-full-name"
				name="fullName"
				autoComplete="name"
				value={values.fullName}
				onChange={onChange}
				required
			/>

			<label htmlFor="doctor-email">Email address *</label>
			<input
				id="doctor-email"
				name="email"
				type="email"
				autoComplete="email"
				value={values.email}
				onChange={onChange}
				required
			/>

			<label htmlFor="doctor-specialization">Specialization *</label>
			<input
				id="doctor-specialization"
				name="specialization"
				value={values.specialization}
				onChange={onChange}
				required
			/>

			<label htmlFor="doctor-license-number">License number *</label>
			<input
				id="doctor-license-number"
				name="licenseNumber"
				value={values.licenseNumber}
				onChange={onChange}
				required
			/>

			<div className="profile-form-actions">
				<button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
				<button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
			</div>
		</form>
	);
}
