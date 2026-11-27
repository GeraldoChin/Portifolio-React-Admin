import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}
  @Get() findProfile() { return this.settings.findProfile(); }
  @Put() @UseGuards(JwtAuthGuard) updateProfile(@Body() dto: UpdateSettingsDto) { return this.settings.updateProfile(dto); }
}
