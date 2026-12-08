import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString, IsUrl, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export class CreateProjectDto {
  @IsString() @MaxLength(120) title: string;
  @IsString() @MaxLength(10000) description: string;
  @IsString() @MaxLength(80) category: string;
  @IsOptional() @IsString() @MaxLength(40) status?: string;
  @IsOptional() @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    try { return JSON.parse(value); } catch { return value; }
  }) @IsArray() @IsString({ each: true }) techs?: string[];
  @IsOptional() @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    try { return JSON.parse(value); } catch { return value; }
  }) @IsArray() @IsString({ each: true }) gallery?: string[];
  @IsOptional() @ValidateIf((_o, value) => value !== '') @IsUrl({ require_protocol: true }) liveUrl?: string;
  @IsOptional() @ValidateIf((_o, value) => value !== '') @IsUrl({ require_protocol: true }) githubUrl?: string;
  @IsOptional() @Transform(({ value }) => value === true || value === 'true') @IsBoolean() featured?: boolean;
  @IsOptional() @Transform(({ value }) => value === true || value === 'true') @IsBoolean() categoryFeatured?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) featuredOrder?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(9) coverImageIndex?: number;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}
