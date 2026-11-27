import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { SkillsService } from './skills.service';

@Controller('skills')
export class SkillsController {
  constructor(private readonly skills: SkillsService) {}
  @Get() findAll() { return this.skills.findAll(); }
  @Post() @UseGuards(JwtAuthGuard) create(@Body() dto: CreateSkillDto) { return this.skills.create(dto); }
  @Put(':id') @UseGuards(JwtAuthGuard) put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillDto) { return this.skills.update(id, dto); }
  @Patch(':id') @UseGuards(JwtAuthGuard) patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillDto) { return this.skills.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.skills.remove(id); }
}
