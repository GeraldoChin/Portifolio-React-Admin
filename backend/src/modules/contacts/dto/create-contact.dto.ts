import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateContactDto {
  @IsString() @MaxLength(100) name: string;
  @IsEmail() @MaxLength(254) email: string;
  @IsString() @MaxLength(160) subject: string;
  @IsString() @MaxLength(5000) message: string;
  @IsOptional() @IsString() @MaxLength(200) website?: string;
}
