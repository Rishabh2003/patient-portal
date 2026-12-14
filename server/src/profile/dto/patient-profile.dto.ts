import { IsDateString, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class PatientProfileDto {
	@IsString()
	@MinLength(1)
	@MaxLength(100)
	fullName!: string;

	@IsDateString()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	dateOfBirth!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(100)
	gender!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(30)
	phone!: string;

	@IsOptional()
	@IsString()
	@MaxLength(1000)
	address?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(200)
	emergencyContactName?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(30)
	emergencyContactPhone?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(30)
	bloodGroup?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	allergies?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	currentMedications?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	medicalConditions?: string | null;

	@IsOptional()
	@IsString()
	@MaxLength(120)
	problemCategory?: string | null;
}
