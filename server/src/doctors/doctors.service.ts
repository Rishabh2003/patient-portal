import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { database } from "../database/database.js";
import { asUserRow, toUser } from "../common/profile-mappers.js";
import type { DatabaseRow, User } from "../common/types.js";
import type { DoctorProfileDto } from "../profile/dto/doctor-profile.dto.js";

const userFields = `id, first_name, last_name, email, role, phone, date_of_birth,
	gender, address, emergency_contact_name, emergency_contact_phone, blood_group,
	allergies, current_medications, medical_conditions, problem_category, specialization, license_number`;

@Injectable()
export class DoctorsService {
	findAll(): User[] {
		const rows = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE role = 'doctor'
			ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE
		`).all() as DatabaseRow[];
		return rows.map((row) => toUser(asUserRow(row)));
	}

	findById(doctorId: string): User {
		const row = database.prepare(`
			SELECT ${userFields}
			FROM users
			WHERE id = ? AND role = 'doctor'
		`).get(doctorId) as DatabaseRow | undefined;
		const doctor = asUserRow(row);
		if (!doctor) {
			throw new NotFoundException("Doctor not found.");
		}
		return toUser(doctor);
	}

	updateProfile(doctorId: string, input: DoctorProfileDto): User {
		const parts = input.fullName.trim().split(/\s+/).filter(Boolean);
		const firstName = parts[0] ?? "";
		const lastName = parts.slice(1).join(" ");
		const email = input.email.trim().toLowerCase();
		const specialization = input.specialization.trim();
		const licenseNumber = input.licenseNumber.trim();

		if (!firstName || !specialization || !licenseNumber) {
			throw new BadRequestException("Full name, specialization, and license number are required.");
		}
		const emailOwner = database.prepare("SELECT id FROM users WHERE lower(email) = ?").get(email) as DatabaseRow | undefined;
		if (emailOwner && String(emailOwner.id) !== doctorId) {
			throw new ConflictException("An account with this email already exists.");
		}
		const licenseOwner = database.prepare("SELECT id FROM users WHERE license_number = ?").get(licenseNumber) as DatabaseRow | undefined;
		if (licenseOwner && String(licenseOwner.id) !== doctorId) {
			throw new ConflictException("A doctor account with this license number already exists.");
		}

		const result = database.prepare(`
			UPDATE users
			SET first_name = ?, last_name = ?, email = ?, specialization = ?, license_number = ?
			WHERE id = ? AND role = 'doctor'
		`).run(firstName, lastName, email, specialization, licenseNumber, doctorId);
		if (result.changes === 0) {
			throw new NotFoundException("Doctor not found.");
		}
		return this.findById(doctorId);
	}
}
