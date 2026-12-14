// Search words can match different parts of a record, like first name and email.
function matchesSearch(record, fields, query) {
	// Ignore letter case and extra spaces so searches feel forgiving.
	const searchTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	// An empty search means the user wants to see every record.
	if (searchTerms.length === 0) {
		return true;
	}

	const searchableText = fields
		// Gather only the fields useful for searching this kind of record.
		.map((field) => record[field])
		.filter(Boolean)
		.join(" ")
		.toLowerCase();

	return searchTerms.every((term) => searchableText.includes(term));
}

// Patients can search by name, contact details, and health categories.
export function matchesPatientSearch(patient, query) {
	return matchesSearch(patient, [
		"firstName",
		"lastName",
		"email",
		"phone",
		"problemCategory",
		"medicalConditions",
	], query);
}

// Patients can search doctors by name, email, or specialization.
export function matchesDoctorSearch(doctor, query) {
	return matchesSearch(doctor, [
		"firstName",
		"lastName",
		"email",
		"specialization",
	], query);
}
