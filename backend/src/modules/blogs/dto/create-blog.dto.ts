import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateBlogDto {
  @IsString() @MaxLength(200) title: string;
  @IsString() @MaxLength(120) author: string;
  @IsOptional() @IsString() @MaxLength(80) category?: string;
  @IsOptional() @IsString() @MaxLength(1000) excerpt?: string;
  @IsOptional() @IsString() @MaxLength(20000) content?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) readTime?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sortOrder?: number;
}
