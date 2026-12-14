import { IsBoolean, IsString, MaxLength, MinLength } from "class-validator";

export class DoctorNoteDto {
	@IsString()
	@MinLength(1)
	@MaxLength(10000)
	diagnosis!: string;

	@IsBoolean()
	shared!: boolean;
}
