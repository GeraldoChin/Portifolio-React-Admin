import { IsDateString, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateServiceDto {
  @IsOptional() @IsString() id?: string;
  @IsOptional() @IsDateString() createdAt?: string;
  @IsOptional() @IsDateString() updatedAt?: string;
  @IsString() @MaxLength(120) name: string;
  @IsString() @MaxLength(5000) description: string;
  @IsString() @MaxLength(80) category: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
