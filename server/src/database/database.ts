import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

// Keep the default data folder stable in both source and compiled runs.
const dataDirectory = process.env.PATIENT_PORTAL_DATA_DIR
	? resolve(process.env.PATIENT_PORTAL_DATA_DIR)
	: join(process.cwd(), "server", "data");
mkdirSync(dataDirectory, { recursive: true });

// Open the existing local database and enforce its foreign-key relationships.
export const database = new DatabaseSync(join(dataDirectory, "patient-portal.db"));
database.exec("PRAGMA foreign_keys = ON");

// Create the account table when setting up a new local database.
database.exec(`
	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		first_name TEXT NOT NULL,
		last_name TEXT NOT NULL,
		email TEXT NOT NULL UNIQUE,
		password_hash TEXT NOT NULL,
		role TEXT NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'doctor')),
		created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
		phone TEXT,
		date_of_birth TEXT,
		gender TEXT,
		address TEXT,
		emergency_contact_name TEXT,
		emergency_contact_phone TEXT,
		blood_group TEXT,
		allergies TEXT,
		current_medications TEXT,
		medical_conditions TEXT,
		specialization TEXT,
		license_number TEXT
	)
`);

// Add new columns to older databases without deleting existing accounts.
const existingUserColumns = new Set(
	database.prepare("PRAGMA table_info(users)").all().map((column) => String(column.name)),
);
if (!existingUserColumns.has("role")) {
	database.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'doctor'))");
}

const profileColumns: Array<[string, string]> = [
	["phone", "TEXT"],
	["date_of_birth", "TEXT"],
	["gender", "TEXT"],
	["address", "TEXT"],
	["emergency_contact_name", "TEXT"],
	["emergency_contact_phone", "TEXT"],
	["blood_group", "TEXT"],
	["allergies", "TEXT"],
	["current_medications", "TEXT"],
	["medical_conditions", "TEXT"],
	["problem_category", "TEXT"],
	["specialization", "TEXT"],
	["license_number", "TEXT"],
];
for (const [name, type] of profileColumns) {
	if (!existingUserColumns.has(name)) {
		database.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
	}
}

// Keep optional phone numbers and doctor license numbers unique.
database.exec(`
	CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique
	ON users(phone) WHERE phone IS NOT NULL AND phone != ''
`);
database.exec(`
	CREATE UNIQUE INDEX IF NOT EXISTS users_license_unique
	ON users(license_number) WHERE license_number IS NOT NULL AND license_number != ''
`);

// Save login tokens separately so they can be expired or revoked at logout.
database.exec(`
	CREATE TABLE IF NOT EXISTS sessions (
		token_hash TEXT PRIMARY KEY,
		user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		expires_at INTEGER NOT NULL
	)
`);
database.exec("CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at)");

// Store each doctor's notes and whether each note is visible to the patient.
database.exec(`
	CREATE TABLE IF NOT EXISTS doctor_patient_notes (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		diagnosis TEXT NOT NULL,
		shared INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0, 1)),
		created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
		updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
	)
`);
database.exec(`
	CREATE INDEX IF NOT EXISTS doctor_patient_notes_patient
	ON doctor_patient_notes(patient_id, doctor_id, created_at DESC)
`);

// A patient can be assigned to only one doctor at a time.
database.exec(`
	CREATE TABLE IF NOT EXISTS patient_assignments (
		patient_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
		doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		assigned_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
	)
`);
database.exec("CREATE INDEX IF NOT EXISTS patient_assignments_doctor ON patient_assignments(doctor_id)");

