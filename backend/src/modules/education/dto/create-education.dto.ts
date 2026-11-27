import { IsDateString, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEducationDto {
  @IsOptional() @IsString() id?: string;
  @IsOptional() @IsDateString() createdAt?: string;
  @IsOptional() @IsDateString() updatedAt?: string;
  @IsString() @MaxLength(160) course: string;
  @IsString() @MaxLength(160) institution: string;
  @IsString() @MaxLength(80) period: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
