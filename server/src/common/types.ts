import type { Request } from "express";
import type { SQLOutputValue } from "node:sqlite";

export type UserRole = "PATIENT" | "DOCTOR";
export type DatabaseRow = Record<string, SQLOutputValue>;

export interface UserRow {
	[key: string]: SQLOutputValue | undefined;
	id: number | bigint;
	first_name: string;
	last_name: string;
	email: string;
	role: "patient" | "doctor";
	phone: string | null;
	date_of_birth: string | null;
	gender: string | null;
	address: string | null;
	emergency_contact_name: string | null;
	emergency_contact_phone: string | null;
	blood_group: string | null;
	allergies: string | null;
	current_medications: string | null;
	medical_conditions: string | null;
	problem_category: string | null;
	specialization: string | null;
	license_number: string | null;
	password_hash?: string;
}

export interface User {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: UserRole;
	phone: string | null;
	dateOfBirth: string | null;
	gender: string | null;
	address: string | null;
	emergencyContactName: string | null;
	emergencyContactPhone: string | null;
	bloodGroup: string | null;
	allergies: string | null;
	currentMedications: string | null;
	medicalConditions: string | null;
	problemCategory: string | null;
	specialization: string | null;
	licenseNumber: string | null;
}

export interface DoctorPatient {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	phone: string | null;
	medicalConditions: string | null;
	problemCategory: string | null;
	assignedDoctorId: string | null;
	assignedDoctorName: string | null;
}

export interface DoctorNote {
	id: string;
	doctorName: string;
	diagnosis: string;
	shared: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface AuthenticatedRequest extends Request {
	user?: User;
	tokenHash?: string;
}
