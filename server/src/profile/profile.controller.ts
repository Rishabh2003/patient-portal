import { Body, Controller, Get, Put } from "@nestjs/common";
import { CurrentUser, Roles } from "../common/decorators.js";
import type { User } from "../common/types.js";
import { DoctorProfileDto } from "./dto/doctor-profile.dto.js";
import { PatientProfileDto } from "./dto/patient-profile.dto.js";
import { ProfileService } from "./profile.service.js";

@Controller("profile")
export class ProfileController {
	constructor(private readonly profileService: ProfileService) {}

	@Get()
	findMyProfile(@CurrentUser() user: User) {
		return this.profileService.findMyProfile(user);
	}

	@Put("patient")
	@Roles("PATIENT")
	updatePatientProfile(
		@CurrentUser() user: User,
		@Body() input: PatientProfileDto,
	) {
		return this.profileService.updatePatientProfile(user, input);
	}

	@Put("doctor")
	@Roles("DOCTOR")
	updateDoctorProfile(
		@CurrentUser() user: User,
		@Body() input: DoctorProfileDto,
	) {
		return this.profileService.updateDoctorProfile(user, input);
	}

	@Get("shared-notes")
	@Roles("PATIENT")
	findSharedNotes(@CurrentUser() user: User) {
		return this.profileService.findSharedNotes(user);
	}
}
