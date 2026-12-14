import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { database } from "../database/database.js";
import { asUserRow, toDoctorNote, toDoctorPatient, toUser } from "../common/profile-mappers.js";
import type { DatabaseRow, DoctorNote, DoctorPatient, User } from "../common/types.js";
import type { PatientProfileDto } from "../profile/dto/patient-profile.dto.js";
import type { DoctorNoteDto } from "./dto/doctor-note.dto.js";

const userFields = `id, first_name, last_name, email, role, phone, date_of_birth,
	gender, address, emergency_contact_name, emergency_contact_phone, blood_group,
	allergies, current_medications, medical_conditions, problem_category, specialization, license_number`;

@Injectable()
export class PatientsService {
	findAll(): User[] {
		const rows = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE role = 'patient'
			ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE
		`).all() as DatabaseRow[];
		return rows.map((row) => toUser(asUserRow(row)));
	}

	findDirectory(): DoctorPatient[] {
		const rows = database.prepare(`
			SELECT
				patients.id, patients.first_name, patients.last_name, patients.email,
				patients.phone, patients.medical_conditions, patients.problem_category,
				doctors.id AS assigned_doctor_id,
				CASE WHEN doctors.id IS NULL THEN NULL
					ELSE 'Dr. ' || doctors.first_name || ' ' || doctors.last_name
				END AS assigned_doctor_name
			FROM users AS patients
			LEFT JOIN patient_assignments AS assignments ON assignments.patient_id = patients.id
			LEFT JOIN users AS doctors ON doctors.id = assignments.doctor_id AND doctors.role = 'doctor'
			WHERE patients.role = 'patient'
			ORDER BY patients.last_name COLLATE NOCASE, patients.first_name COLLATE NOCASE
		`).all() as DatabaseRow[];
		return rows.map(toDoctorPatient);
	}

	findById(patientId: string): User {
		const row = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE id = ? AND role = 'patient'
		`).get(patientId) as DatabaseRow | undefined;
		const userRow = asUserRow(row);
		if (!userRow) {
			throw new NotFoundException("Patient not found.");
		}
		return toUser(userRow);
	}

	updateProfile(patientId: string, input: Partial<PatientProfileDto>, requireCompleteProfile: boolean): User {
		const row = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE id = ? AND role = 'patient'
		`).get(patientId) as DatabaseRow | undefined;
		const existing = asUserRow(row);
		if (!existing) {
			throw new NotFoundException("Patient not found.");
		}

		const oldFullName = `${existing.first_name} ${existing.last_name}`.trim();
		const fullName = input.fullName === undefined
			? oldFullName
			: typeof input.fullName === "string" ? input.fullName.trim() : "";
		const nameParts = fullName.split(/\s+/).filter(Boolean);
		const firstName = nameParts[0] ?? "";
		const lastName = nameParts.slice(1).join(" ");
		const dateOfBirth = input.dateOfBirth === undefined
			? existing.date_of_birth
			: typeof input.dateOfBirth === "string" ? input.dateOfBirth.trim() || null : null;
		const gender = input.gender === undefined
			? existing.gender
			: typeof input.gender === "string" ? input.gender.trim() || null : null;
		const phone = input.phone === undefined
			? existing.phone
			: typeof input.phone === "string" ? input.phone.trim() || null : null;

		if (
			(input.fullName !== undefined && !firstName) ||
			(input.dateOfBirth !== undefined && !dateOfBirth) ||
			(input.gender !== undefined && !gender) ||
			(input.phone !== undefined && !phone) ||
			(requireCompleteProfile && (!firstName || !dateOfBirth || !gender || !phone))
		) {
			throw new BadRequestException("Full name, date of birth, gender, and phone number are required.");
		}
		if (dateOfBirth && !this.isValidPastOrPresentDate(dateOfBirth)) {
			throw new BadRequestException("Enter a valid date of birth that is not in the future.");
		}

		const phoneOwner = phone
			? database.prepare("SELECT id FROM users WHERE phone = ?").get(phone) as DatabaseRow | undefined
			: undefined;
		if (phoneOwner && String(phoneOwner.id) !== String(patientId)) {
			throw new ConflictException("An account with this phone number already exists.");
		}

		const optionalValue = (
			field: keyof PatientProfileDto,
			previous: string | null,
		): string | null => {
			const value = input[field];
			if (value === undefined) {
				return previous;
			}
			return typeof value === "string" ? value.trim() || null : null;
		};
		const medicalConditions = optionalValue("medicalConditions", existing.medical_conditions);
		const problemCategory = input.problemCategory === undefined
			? existing.problem_category
			: typeof input.problemCategory === "string" && input.problemCategory.trim()
				? input.problemCategory.trim()
				: null;

		database.prepare(`
			UPDATE users
			SET first_name = ?, last_name = ?, phone = ?, date_of_birth = ?, gender = ?,
				address = ?, emergency_contact_name = ?, emergency_contact_phone = ?,
				blood_group = ?, allergies = ?, current_medications = ?, medical_conditions = ?,
				problem_category = ?
			WHERE id = ? AND role = 'patient'
		`).run(
			firstName || existing.first_name,
			lastName,
			phone,
			dateOfBirth,
			gender,
			optionalValue("address", existing.address),
			optionalValue("emergencyContactName", existing.emergency_contact_name),
			optionalValue("emergencyContactPhone", existing.emergency_contact_phone),
			optionalValue("bloodGroup", existing.blood_group),
			optionalValue("allergies", existing.allergies),
			optionalValue("currentMedications", existing.current_medications),
			medicalConditions,
			problemCategory,
			patientId,
		);
		return this.findById(patientId);
	}

	findDoctorNotes(patientId: string, doctorId: string): DoctorNote[] {
		this.findById(patientId);
		const rows = database.prepare(`
			SELECT notes.id, notes.doctor_id, notes.patient_id, notes.diagnosis,
				notes.shared, notes.created_at, notes.updated_at,
				doctors.first_name AS doctor_first_name, doctors.last_name AS doctor_last_name
			FROM doctor_patient_notes AS notes
			JOIN users AS doctors ON doctors.id = notes.doctor_id
			WHERE notes.patient_id = ? AND notes.doctor_id = ?
			ORDER BY notes.created_at DESC, notes.id DESC
		`).all(patientId, doctorId) as DatabaseRow[];
		return rows.map(toDoctorNote);
	}

	saveDoctorNote(patientId: string, doctor: User, input: DoctorNoteDto): DoctorNote {
		this.findById(patientId);
		const diagnosis = input.diagnosis.trim();
		if (!diagnosis) {
			throw new BadRequestException("Diagnosis or update is required.");
		}

		const result = database.prepare(`
			INSERT INTO doctor_patient_notes (doctor_id, patient_id, diagnosis, shared)
			VALUES (?, ?, ?, ?)
		`).run(doctor.id, patientId, diagnosis, input.shared ? 1 : 0);
		return this.findDoctorNote(String(result.lastInsertRowid), doctor.id, patientId);
	}

	updateDoctorNote(patientId: string, noteId: string, doctorId: string, input: DoctorNoteDto): DoctorNote {
		const diagnosis = input.diagnosis.trim();
		if (!diagnosis) {
			throw new BadRequestException("Diagnosis or update is required.");
		}
		const update = database.prepare(`
			UPDATE doctor_patient_notes
			SET diagnosis = ?, shared = ?, updated_at = CURRENT_TIMESTAMP
			WHERE id = ? AND doctor_id = ? AND patient_id = ?
		`).run(diagnosis, input.shared ? 1 : 0, noteId, doctorId, patientId);
		if (update.changes === 0) {
			throw new NotFoundException("Doctor note not found.");
		}
		return this.findDoctorNote(noteId, doctorId, patientId);
	}

	assignToDoctor(patientId: string, doctor: User): DoctorPatient {
		this.findById(patientId);
		const assignment = database.prepare(`
			INSERT INTO patient_assignments (patient_id, doctor_id)
			VALUES (?, ?)
			ON CONFLICT(patient_id) DO NOTHING
		`).run(patientId, doctor.id);
		if (assignment.changes === 0) {
			throw new ConflictException(
				"This patient has already been assigned to a doctor. Refresh the list to see the latest assignment.",
			);
		}
		return this.findDirectoryPatient(patientId);
	}

	unassignFromDoctor(patientId: string, doctorId: string): { success: boolean } {
		const result = database.prepare(`
			DELETE FROM patient_assignments
			WHERE patient_id = ? AND doctor_id = ?
		`).run(patientId, doctorId);
		return { success: result.changes > 0 };
	}

	private findDirectoryPatient(patientId: string): DoctorPatient {
		const row = database.prepare(`
			SELECT
				patients.id, patients.first_name, patients.last_name, patients.email,
				patients.phone, patients.medical_conditions, patients.problem_category,
				doctors.id AS assigned_doctor_id,
				CASE WHEN doctors.id IS NULL THEN NULL
					ELSE 'Dr. ' || doctors.first_name || ' ' || doctors.last_name
				END AS assigned_doctor_name
			FROM users AS patients
			LEFT JOIN patient_assignments AS assignments ON assignments.patient_id = patients.id
			LEFT JOIN users AS doctors ON doctors.id = assignments.doctor_id AND doctors.role = 'doctor'
			WHERE patients.role = 'patient' AND patients.id = ?
		`).get(patientId) as DatabaseRow | undefined;
		if (!row) {
			throw new NotFoundException("Patient not found.");
		}
		return toDoctorPatient(row);
	}

	private findDoctorNote(noteId: string, doctorId: string, patientId: string): DoctorNote {
		const row = database.prepare(`
			SELECT notes.id, notes.doctor_id, notes.patient_id, notes.diagnosis,
				notes.shared, notes.created_at, notes.updated_at,
				doctors.first_name AS doctor_first_name, doctors.last_name AS doctor_last_name
			FROM doctor_patient_notes AS notes
			JOIN users AS doctors ON doctors.id = notes.doctor_id
			WHERE notes.id = ? AND notes.doctor_id = ? AND notes.patient_id = ?
		`).get(noteId, doctorId, patientId) as DatabaseRow | undefined;
		if (!row) {
			throw new NotFoundException("Doctor note not found.");
		}
		return toDoctorNote(row);
	}

	private isValidPastOrPresentDate(value: string): boolean {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
			return false;
		}
		const date = new Date(`${value}T00:00:00.000Z`);
		return !Number.isNaN(date.getTime()) &&
			date.toISOString().slice(0, 10) === value &&
			date.getTime() <= Date.now();
	}
}
