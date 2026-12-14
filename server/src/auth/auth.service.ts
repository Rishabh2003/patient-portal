import {
	BadRequestException,
	ConflictException,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { database } from "../database/database.js";
import { asUserRow, toUser } from "../common/profile-mappers.js";
import type { DatabaseRow, User, UserRow } from "../common/types.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";

const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;
const userFields = `id, first_name, last_name, email, role, phone, date_of_birth,
	gender, address, emergency_contact_name, emergency_contact_phone, blood_group,
	allergies, current_medications, medical_conditions, problem_category, specialization, license_number`;

@Injectable()
export class AuthService {
	register(input: RegisterDto): { user: User; token: string } {
		const fullName = input.fullName.trim();
		const parts = fullName.split(/\s+/).filter(Boolean);
		const firstName = parts[0] ?? "";
		const lastName = parts.slice(1).join(" ");
		const email = input.email.trim().toLowerCase();
		const role = input.role.toLowerCase() as "patient" | "doctor";
		const phone = input.phone?.trim() || null;
		const specialization = input.specialization?.trim() || null;
		const licenseNumber = input.licenseNumber?.trim() || null;

		if (!firstName) {
			throw new BadRequestException("Full name is required.");
		}
		if (role === "patient" && !phone) {
			throw new BadRequestException("Phone number is required for patient registration.");
		}
		if (role === "doctor" && (!specialization || !licenseNumber)) {
			throw new BadRequestException("Specialization and license number are required for doctor registration.");
		}
		if (database.prepare("SELECT id FROM users WHERE lower(email) = ?").get(email)) {
			throw new ConflictException("An account with this email already exists.");
		}
		if (phone && database.prepare("SELECT id FROM users WHERE phone = ?").get(phone)) {
			throw new ConflictException("An account with this phone number already exists.");
		}
		if (licenseNumber && database.prepare("SELECT id FROM users WHERE license_number = ?").get(licenseNumber)) {
			throw new ConflictException("A doctor account with this license number already exists.");
		}

		const result = database.prepare(`
			INSERT INTO users (
				first_name, last_name, email, password_hash, role, phone, specialization, license_number
			)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)
		`).run(
			firstName,
			lastName,
			email,
			this.hashPassword(input.password),
			role,
			role === "patient" ? phone : null,
			role === "doctor" ? specialization : null,
			role === "doctor" ? licenseNumber : null,
		);
		const userRow = this.findUserById(result.lastInsertRowid);
		return this.createSession(userRow);
	}

	login(input: LoginDto): { user: User; token: string } {
		const identifier = input.identifier.trim();
		const row = database.prepare(`
			SELECT ${userFields}, password_hash
			FROM users
			WHERE lower(email) = ? OR phone = ?
		`).get(identifier.toLowerCase(), identifier) as DatabaseRow | undefined;
		const userRow = asUserRow(row);
		if (
			!userRow ||
			userRow.role.toUpperCase() !== input.role ||
			!this.passwordMatches(input.password, userRow.password_hash)
		) {
			throw new UnauthorizedException("Invalid email or phone number, password, or account type.");
		}
		return this.createSession(userRow);
	}

	findSessionForToken(token: string): { user: User; tokenHash: string } | null {
		const tokenHash = createHash("sha256").update(token).digest("hex");
		const now = Date.now();
		const row = database.prepare(`
			SELECT ${userFields}, sessions.token_hash, sessions.expires_at
			FROM sessions
			JOIN users ON users.id = sessions.user_id
			WHERE sessions.token_hash = ? AND sessions.expires_at > ?
		`).get(tokenHash, now) as DatabaseRow | undefined;
		const userRow = asUserRow(row);

		if (!userRow) {
			database.prepare("DELETE FROM sessions WHERE token_hash = ? AND expires_at <= ?")
				.run(tokenHash, now);
			return null;
		}
		return { user: toUser(userRow), tokenHash };
	}

	logout(tokenHash: string | undefined): { success: true } {
		if (tokenHash) {
			database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
		}
		return { success: true };
	}

	private createSession(userRow: UserRow): { user: User; token: string } {
		database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
		const token = randomBytes(32).toString("hex");
		const tokenHash = createHash("sha256").update(token).digest("hex");
		database.prepare(`
			INSERT INTO sessions (token_hash, user_id, expires_at)
			VALUES (?, ?, ?)
		`).run(tokenHash, userRow.id, Date.now() + SESSION_LIFETIME_MS);
		return { user: toUser(userRow), token };
	}

	private findUserById(id: number | bigint): UserRow {
		const row = database.prepare(`
			SELECT ${userFields}, password_hash
			FROM users
			WHERE id = ?
		`).get(id) as DatabaseRow | undefined;
		const userRow = asUserRow(row);
		if (!userRow) {
			throw new BadRequestException("The new account could not be loaded.");
		}
		return userRow;
	}

	private hashPassword(password: string): string {
		const salt = randomBytes(16).toString("hex");
		const hash = scryptSync(password, salt, 64).toString("hex");
		return `${salt}:${hash}`;
	}

	private passwordMatches(password: string, storedHash: string | undefined): boolean {
		const [salt, hash] = storedHash?.split(":") ?? [];
		if (!salt || !hash || !/^[a-f0-9]+$/i.test(hash) || hash.length % 2 !== 0) {
			return false;
		}

		const expected = Buffer.from(hash, "hex");
		const actual = scryptSync(password, salt, expected.length);
		return expected.length > 0 && timingSafeEqual(expected, actual);
	}
}
