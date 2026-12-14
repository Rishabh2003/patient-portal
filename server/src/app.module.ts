import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { AuthModule } from "./auth/auth.module.js";
import { RolesGuard } from "./common/roles.guard.js";
import { SessionAuthGuard } from "./common/session-auth.guard.js";
import { DatabaseModule } from "./database/database.module.js";
import { DoctorsModule } from "./doctors/doctors.module.js";
import { HealthController } from "./health.controller.js";
import { PatientsModule } from "./patients/patients.module.js";
import { ProfileModule } from "./profile/profile.module.js";

@Module({
	// imports: feature modules that provide part of the application.
	imports: [
		DatabaseModule,
		AuthModule,
		PatientsModule,
		DoctorsModule,
		ProfileModule,
	],
	// controllers: classes that receive HTTP requests.
	controllers: [HealthController],
	// Providers that run for every route in the application.
	providers: [
		{ provide: APP_GUARD, useClass: SessionAuthGuard },
		{ provide: APP_GUARD, useClass: RolesGuard },
	],
})
export class AppModule {}
