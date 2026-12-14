import { PartialType } from "@nestjs/mapped-types";
import { PatientProfileDto } from "./patient-profile.dto.js";

export class UpdatePatientProfileDto extends PartialType(PatientProfileDto) {}
