import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

// Decorators below each property run validation rules before the controller.
export class RegisterDto {
	@IsString()
	@MinLength(1)
	@MaxLength(100)
	fullName!: string;

	@IsEmail()
	@MaxLength(254)
	email!: string;

	@IsString()
	@MinLength(8)
	@MaxLength(200)
	password!: string;

	@IsIn(["PATIENT", "DOCTOR"])
	role!: "PATIENT" | "DOCTOR";

	@IsOptional()
	@IsString()
	@Matches(/^[0-9]{10,15}$/)
	phone?: string;

	@IsOptional()
	@IsString()
	@MaxLength(120)
	specialization?: string;

	@IsOptional()
	@IsString()
	@MaxLength(120)
	licenseNumber?: string;
}
