import { Controller, Get, Param } from "@nestjs/common";
import { Roles } from "../common/decorators.js";
import { DoctorsService } from "./doctors.service.js";

@Controller("doctors")
@Roles("PATIENT")
export class DoctorsController {
	constructor(private readonly doctorsService: DoctorsService) {}

	@Get()
	findAll() {
		return this.doctorsService.findAll();
	}

	@Get(":doctorId")
	findById(@Param("doctorId") doctorId: string) {
		return this.doctorsService.findById(doctorId);
	}
}
