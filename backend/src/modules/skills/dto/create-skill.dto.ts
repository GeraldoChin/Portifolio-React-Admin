import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateSkillDto {
  @IsOptional() @IsString() id?: string;
  @IsString() @MaxLength(100) name: string;
  @IsString() @MaxLength(100) icon: string;
  @IsOptional() @IsString() @MaxLength(2048) iconUrl?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100) percent?: number;
  @IsOptional() @IsIn(['static', 'marquee']) placement?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
