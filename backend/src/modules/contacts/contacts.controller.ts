import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactsService } from './contacts.service';

@Controller('contacts')
export class ContactsController {
  constructor(private readonly contacts: ContactsService) {}
  @Get() @UseGuards(JwtAuthGuard) findAll() { return this.contacts.findAll(); }
  @Post() create(@Body() dto: CreateContactDto) {
    if (dto.website) return { ok: true };
    return this.contacts.create(dto);
  }
  @Put(':id') @UseGuards(JwtAuthGuard) put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateContactDto) { return this.contacts.update(id, dto); }
  @Patch(':id') @UseGuards(JwtAuthGuard) patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateContactDto) { return this.contacts.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.contacts.remove(id); }
}
