import { Injectable, NotFoundException } from "@nestjs/common";
import { database } from "../database/database.js";
import { asUserRow, toDoctorNote, toUser } from "../common/profile-mappers.js";
import type { DatabaseRow, DoctorNote, User } from "../common/types.js";
import { DoctorsService } from "../doctors/doctors.service.js";
import { PatientsService } from "../patients/patients.service.js";
import type { DoctorProfileDto } from "./dto/doctor-profile.dto.js";
import type { PatientProfileDto } from "./dto/patient-profile.dto.js";

const userFields = `id, first_name, last_name, email, role, phone, date_of_birth,
	gender, address, emergency_contact_name, emergency_contact_phone, blood_group,
	allergies, current_medications, medical_conditions, problem_category, specialization, license_number`;

@Injectable()
export class ProfileService {
	constructor(
		private readonly patientsService: PatientsService,
		private readonly doctorsService: DoctorsService,
	) {}

	findMyProfile(user: User): User {
		const tableRole = user.role === "DOCTOR" ? "doctor" : "patient";
		const row = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE id = ? AND role = ?
		`).get(user.id, tableRole) as DatabaseRow | undefined;
		const profile = asUserRow(row);
		if (!profile) {
			throw new NotFoundException("Profile not found.");
		}
		return toUser(profile);
	}

	updatePatientProfile(user: User, input: PatientProfileDto): User {
		return this.patientsService.updateProfile(user.id, input, true);
	}

	updateDoctorProfile(user: User, input: DoctorProfileDto): User {
		return this.doctorsService.updateProfile(user.id, input);
	}

	findSharedNotes(user: User): DoctorNote[] {
		const rows = database.prepare(`
			SELECT notes.id, notes.doctor_id, notes.patient_id, notes.diagnosis,
				notes.shared, notes.created_at, notes.updated_at,
				doctors.first_name AS doctor_first_name, doctors.last_name AS doctor_last_name
			FROM doctor_patient_notes AS notes
			JOIN users AS doctors ON doctors.id = notes.doctor_id
			WHERE notes.patient_id = ? AND notes.shared = 1
			ORDER BY notes.created_at DESC, notes.id DESC
		`).all(user.id) as DatabaseRow[];
		return rows.map(toDoctorNote);
	}
}
