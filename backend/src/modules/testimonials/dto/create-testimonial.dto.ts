import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateTestimonialDto {
  @IsString() @MaxLength(120) name: string;
  @IsString() @MaxLength(120) company: string;
  @IsString() @MaxLength(120) role: string;
  @IsString() @MaxLength(5000) text: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(5) rating?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
