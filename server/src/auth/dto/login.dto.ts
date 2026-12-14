import { IsIn, IsString, MaxLength, MinLength } from "class-validator";

// A DTO describes the shape and validation rules for incoming request data.
// It does not contain database or business logic.
export class LoginDto {
	@IsString()
	@MinLength(1)
	@MaxLength(254)
	identifier!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(200)
	password!: string;

	@IsIn(["PATIENT", "DOCTOR"])
	role!: "PATIENT" | "DOCTOR";
}
