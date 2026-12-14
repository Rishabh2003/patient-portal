import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";

@Module({
	// This module owns the auth HTTP endpoints and business logic.
	controllers: [AuthController],
	providers: [AuthService],
	// Exporting AuthService allows another module, such as the guards,
	// to receive it through dependency injection.
	exports: [AuthService],
})
export class AuthModule {}
