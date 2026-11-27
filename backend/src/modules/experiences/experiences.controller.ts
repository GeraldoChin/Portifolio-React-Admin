import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { ExperiencesService } from './experiences.service';

@Controller('experiences')
export class ExperiencesController {
  constructor(private readonly experiences: ExperiencesService) {}
  @Get() findAll() { return this.experiences.findAll(); }
  @Post() @UseGuards(JwtAuthGuard) create(@Body() dto: CreateExperienceDto) { return this.experiences.create(dto); }
  @Put(':id') @UseGuards(JwtAuthGuard) put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateExperienceDto) { return this.experiences.update(id, dto); }
  @Patch(':id') @UseGuards(JwtAuthGuard) patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateExperienceDto) { return this.experiences.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.experiences.remove(id); }
}
