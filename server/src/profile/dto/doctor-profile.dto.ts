import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class DoctorProfileDto {
	@IsString()
	@MinLength(1)
	@MaxLength(100)
	fullName!: string;

	@IsEmail()
	@MaxLength(254)
	email!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(120)
	specialization!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(120)
	licenseNumber!: string;
}
