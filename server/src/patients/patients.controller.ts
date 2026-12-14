import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from "@nestjs/common";
import { CurrentUser, Roles } from "../common/decorators.js";
import type { User } from "../common/types.js";
import { UpdatePatientProfileDto } from "../profile/dto/update-patient-profile.dto.js";
import { DoctorNoteDto } from "./dto/doctor-note.dto.js";
import { PatientsService } from "./patients.service.js";

@Controller("patients")
@Roles("DOCTOR")
export class PatientsController {
	// This controller is for doctor-only patient operations.
	constructor(private readonly patientsService: PatientsService) {}

	@Get()
	findAll() {
		return this.patientsService.findAll();
	}

	@Get("directory")
	findDirectory() {
		return this.patientsService.findDirectory();
	}

	@Get(":patientId")
	findById(@Param("patientId") patientId: string) {
		return this.patientsService.findById(patientId);
	}

	@Patch(":patientId")
	updatePatient(
		@Param("patientId") patientId: string,
		@Body() input: UpdatePatientProfileDto,
	) {
		return this.patientsService.updateProfile(patientId, input, false);
	}

	@Get(":patientId/notes")
	findDoctorNotes(
		@Param("patientId") patientId: string,
		@CurrentUser() doctor: User,
	) {
		return this.patientsService.findDoctorNotes(patientId, doctor.id);
	}

	@Post(":patientId/notes")
	saveDoctorNote(
		@Param("patientId") patientId: string,
		@CurrentUser() doctor: User,
		@Body() input: DoctorNoteDto,
	) {
		return this.patientsService.saveDoctorNote(patientId, doctor, input);
	}

	@Patch(":patientId/notes/:noteId")
	updateDoctorNote(
		@Param("patientId") patientId: string,
		@Param("noteId") noteId: string,
		@CurrentUser() doctor: User,
		@Body() input: DoctorNoteDto,
	) {
		return this.patientsService.updateDoctorNote(patientId, noteId, doctor.id, input);
	}

	@Put(":patientId/assignment")
	assignToDoctor(
		@Param("patientId") patientId: string,
		@CurrentUser() doctor: User,
	) {
		return this.patientsService.assignToDoctor(patientId, doctor);
	}

	@Delete(":patientId/assignment")
	unassignFromDoctor(
		@Param("patientId") patientId: string,
		@CurrentUser() doctor: User,
	) {
		return this.patientsService.unassignFromDoctor(patientId, doctor.id);
	}
}
