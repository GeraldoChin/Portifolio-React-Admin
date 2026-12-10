import { Module } from '@nestjs/common';
import { ContactsController } from './contacts.controller';
import { ContactsService } from './contacts.service';
import { MailService } from './mail.service';

@Module({ controllers: [ContactsController], providers: [ContactsService, MailService] })
export class ContactsModule {}