import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { EducationService } from './education.service';

@Controller('education')
export class EducationController {
  constructor(private readonly education: EducationService) {}
  @Get() findAll() { return this.education.findAll(); }
  @Post() @UseGuards(JwtAuthGuard) create(@Body() dto: CreateEducationDto) { return this.education.create(dto); }
  @Put(':id') @UseGuards(JwtAuthGuard) put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEducationDto) { return this.education.update(id, dto); }
  @Patch(':id') @UseGuards(JwtAuthGuard) patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEducationDto) { return this.education.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.education.remove(id); }
}
