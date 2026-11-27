import { IsDateString, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExperienceDto {
  @IsOptional() @IsString() id?: string;
  @IsOptional() @IsDateString() createdAt?: string;
  @IsOptional() @IsDateString() updatedAt?: string;
  @IsString() @MaxLength(120) title: string;
  @IsString() @MaxLength(120) company: string;
  @IsString() @MaxLength(80) period: string;
  @IsString() @MaxLength(5000) description: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
