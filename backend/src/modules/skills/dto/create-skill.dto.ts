import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateSkillDto {
  @IsOptional() @IsString() id?: string;
  @IsString() @MaxLength(100) name: string;
  @IsString() @MaxLength(100) icon: string;
  @Type(() => Number) @IsInt() @Min(0) @Max(100) percent: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
