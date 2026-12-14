import type { DatabaseRow, DoctorNote, DoctorPatient, User, UserRow } from "./types.js";

// Convert database column names into the profile shape sent by the API.
export function toUser(row: UserRow): User {
	return {
		id: String(row.id),
		firstName: row.first_name,
		lastName: row.last_name,
		email: row.email,
		role: row.role.toUpperCase() as User["role"],
		phone: row.phone,
		dateOfBirth: row.date_of_birth,
		gender: row.gender,
		address: row.address,
		emergencyContactName: row.emergency_contact_name,
		emergencyContactPhone: row.emergency_contact_phone,
		bloodGroup: row.blood_group,
		allergies: row.allergies,
		currentMedications: row.current_medications,
		medicalConditions: row.medical_conditions,
		problemCategory: row.problem_category,
		specialization: row.specialization,
		licenseNumber: row.license_number,
	};
}

// Keep database result casts together at the SQLite boundary.
export function asUserRow(row: DatabaseRow): UserRow;
export function asUserRow(row: undefined): undefined;
export function asUserRow(row: DatabaseRow | undefined): UserRow | undefined;
export function asUserRow(row: DatabaseRow | undefined): UserRow | undefined {
	return row as UserRow | undefined;
}

// Convert a note row and its author's name into the response shape.
export function toDoctorNote(row: DatabaseRow): DoctorNote {
	return {
		id: String(row.id),
		doctorName: `${row.doctor_first_name} ${row.doctor_last_name}`.trim(),
		diagnosis: String(row.diagnosis),
		shared: Boolean(row.shared),
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at),
	};
}

// Convert the patient directory row, including its doctor assignment.
export function toDoctorPatient(row: DatabaseRow): DoctorPatient {
	return {
		id: String(row.id),
		firstName: String(row.first_name),
		lastName: String(row.last_name),
		email: String(row.email),
		phone: typeof row.phone === "string" ? row.phone : null,
		medicalConditions: typeof row.medical_conditions === "string" ? row.medical_conditions : null,
		problemCategory: typeof row.problem_category === "string" ? row.problem_category : null,
		assignedDoctorId: row.assigned_doctor_id == null ? null : String(row.assigned_doctor_id),
		assignedDoctorName: typeof row.assigned_doctor_name === "string" ? row.assigned_doctor_name : null,
	};
}
