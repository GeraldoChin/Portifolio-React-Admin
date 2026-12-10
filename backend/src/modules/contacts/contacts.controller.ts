import { Body, Controller, Delete, Get, Logger, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactsService } from './contacts.service';
import { MailService } from './mail.service';

@Controller('contacts')
export class ContactsController {
  private readonly logger = new Logger(ContactsController.name);

  constructor(private readonly contacts: ContactsService, private readonly mail: MailService) {}
  @Get() @UseGuards(JwtAuthGuard) findAll() { return this.contacts.findAll(); }
  @Post() async create(@Body() dto: CreateContactDto) {
    if (dto.website) return { ok: true };
    const saved = await this.contacts.create(dto);
    this.mail.sendContact(dto).catch((err) => this.logger.error(`Falha ao enviar email: ${err?.message ?? err}`));
    return saved;
  }
  @Put(':id') @UseGuards(JwtAuthGuard) put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateContactDto) { return this.contacts.update(id, dto); }
  @Patch(':id') @UseGuards(JwtAuthGuard) patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateContactDto) { return this.contacts.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.contacts.remove(id); }
}