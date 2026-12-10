import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { CreateContactDto } from './dto/create-contact.dto';

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  private getTransporter(): nodemailer.Transporter | null {
    if (this.transporter) return this.transporter;
    const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
    this.transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 465),
      secure: SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    return this.transporter;
  }

  async sendContact(dto: CreateContactDto): Promise<void> {
    const transporter = this.getTransporter();
    const to = process.env.CONTACT_TO;
    if (!transporter || !to) {
      this.logger.warn('SMTP_* ou CONTACT_TO em falta; email nao enviado.');
      return;
    }
    const name = oneLine(dto.name);
    const subject = oneLine(dto.subject);
    await transporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'Geraldo Chin'}" <${process.env.SMTP_USER}>`,
      to,
      replyTo: dto.email,
      subject: `Novo contacto: ${subject}`,
      text: `Nome: ${name}\nEmail: ${dto.email}\nAssunto: ${subject}\n\n${dto.message}`,
      html:
        `<p><strong>Nome:</strong> ${escapeHtml(name)}</p>` +
        `<p><strong>Email:</strong> ${escapeHtml(dto.email)}</p>` +
        `<p><strong>Assunto:</strong> ${escapeHtml(subject)}</p>` +
        `<p>${escapeHtml(dto.message).replace(/\n/g, '<br>')}</p>`,
    });
  }
}