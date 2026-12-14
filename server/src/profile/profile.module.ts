import { Module } from "@nestjs/common";
import { DoctorsModule } from "../doctors/doctors.module.js";
import { PatientsModule } from "../patients/patients.module.js";
import { ProfileController } from "./profile.controller.js";
import { ProfileService } from "./profile.service.js";

@Module({
	imports: [DoctorsModule, PatientsModule],
	controllers: [ProfileController],
	providers: [ProfileService],
})
export class ProfileModule {}
