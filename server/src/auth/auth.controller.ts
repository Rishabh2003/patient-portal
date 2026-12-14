import { Body, Controller, Post, Req } from "@nestjs/common";
import { Public } from "../common/decorators.js";
import type { AuthenticatedRequest } from "../common/types.js";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";

@Controller("auth")
export class AuthController {
	// NestJS dependency injection creates and supplies AuthService here.
	constructor(private readonly authService: AuthService) {}

	@Public()
	@Post("register")
	register(@Body() input: RegisterDto) {
		// @Body reads the JSON request body and validates it as RegisterDto.
		return this.authService.register(input);
	}

	@Public()
	@Post("login")
	login(@Body() input: LoginDto) {
		return this.authService.login(input);
	}

	@Post("logout")
	logout(@Req() request: AuthenticatedRequest) {
		return this.authService.logout(request.tokenHash);
	}
}
