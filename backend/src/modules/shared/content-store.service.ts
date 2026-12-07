import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.module';
import { CloudinaryService } from '../../storage/cloudinary.service';

const resources = {
  services: { model: 'service', fields: ['name', 'description', 'icon', 'category', 'shortDescription', 'features', 'accent', 'sortOrder'], required: ['name', 'description', 'category'] },
  experiences: { model: 'experience', fields: ['title', 'company', 'period', 'description', 'sortOrder'], required: ['title', 'company', 'period', 'description'] },
  education: { model: 'education', fields: ['course', 'institution', 'period', 'sortOrder'], required: ['course', 'institution', 'period'] },
  skills: { model: 'skill', fields: ['name', 'icon', 'percent', 'sortOrder'], required: ['name', 'icon', 'percent'] },
  testimonials: { model: 'testimonial', fields: ['name', 'company', 'role', 'text', 'rating', 'sortOrder'], required: ['name', 'company', 'role', 'text'] },
  blogs: { model: 'blog', fields: ['title', 'author', 'category', 'excerpt', 'content', 'date', 'readTime', 'glyph', 'gradient'], required: ['title', 'author'] },
  contacts: { model: 'contact', fields: ['name', 'email', 'subject', 'message', 'replied', 'replyMessage'], required: ['name', 'email', 'subject', 'message'] },
} as const;

type ResourceName = keyof typeof resources;

@Injectable()
export class ContentStoreService {
  constructor(private readonly prisma: PrismaService, private readonly cloudinary: CloudinaryService) {}

  private config(name: string) {
    if (!(name in resources)) throw new NotFoundException('Módulo não encontrado.');
    return resources[name as ResourceName];
  }

  private delegate(name: string): any {
    const config = this.config(name);
    return (this.prisma as any)[config.model];
  }

  private present(name: string, item: any) {
    if (!item) return item;
    if (name === 'blogs') return { ...item, image: item.imageUrl };
    if (name === 'testimonials') return { ...item, avatar: item.avatarUrl };
    if (name === 'contacts') return { ...item, reply_message: item.replyMessage };
    return item;
  }

  async list(name: string) {
    this.config(name);
    if (name === 'contacts') throw new BadRequestException('Este módulo exige sessão administrativa.');
    if (name === 'settings') return this.getSettings();
    const orderBy = name === 'blogs'
      ? [{ date: 'desc' as const }, { createdAt: 'desc' as const }]
      : [{ sortOrder: 'asc' as const }, { createdAt: 'desc' as const }];
    const records = await this.delegate(name).findMany({ orderBy });
    return records.map((item: any) => this.present(name, item));
  }

  async getSettings() {
    return this.prisma.siteSetting.upsert({ where: { id: 'site' }, create: { id: 'site' }, update: {} });
  }

  async updateSettings(body: Record<string, any>) {
    const data = this.pick(body, ['name', 'email']);
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new BadRequestException('Email inválido.');
    return this.prisma.siteSetting.upsert({ where: { id: 'site' }, create: { id: 'site', ...data }, update: data });
  }

  async create(name: string, body: Record<string, any>, file?: Express.Multer.File) {
    const config = this.config(name);
    const data = this.normalize(name, body, true);
    for (const key of config.required) {
      if (data[key] === undefined || data[key] === '') throw new BadRequestException(`O campo ${key} é obrigatório.`);
    }
    let uploaded;
    if (file && (name === 'blogs' || name === 'testimonials')) uploaded = await this.cloudinary.upload(file.buffer);
    if (uploaded && name === 'blogs') Object.assign(data, { imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id });
    if (uploaded && name === 'testimonials') Object.assign(data, { avatarUrl: uploaded.secure_url, avatarPublicId: uploaded.public_id });
    const created = await this.delegate(name).create({ data });
    return this.present(name, created);
  }

  async update(name: string, id: string, body: Record<string, any>, file?: Express.Multer.File) {
    const config = this.config(name);
    const delegate = this.delegate(name);
    const current = await delegate.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Registo não encontrado.');
    const data = this.normalize(name, body, false);
    let uploaded;
    if (file && (name === 'blogs' || name === 'testimonials')) uploaded = await this.cloudinary.upload(file.buffer);
    if (uploaded && name === 'blogs') Object.assign(data, { imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id });
    if (uploaded && name === 'testimonials') Object.assign(data, { avatarUrl: uploaded.secure_url, avatarPublicId: uploaded.public_id });
    const updated = await delegate.update({ where: { id }, data });
    if (uploaded) await this.cloudinary.remove(name === 'blogs' ? current.imagePublicId : current.avatarPublicId);
    return this.present(name, updated);
  }

  async remove(name: string, id: string) {
    const delegate = this.delegate(name);
    const current = await delegate.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Registo não encontrado.');
    const deleted = await delegate.delete({ where: { id } });
    if (name === 'blogs') await this.cloudinary.remove(current.imagePublicId);
    if (name === 'testimonials') await this.cloudinary.remove(current.avatarPublicId);
    return this.present(name, deleted);
  }

  async listContacts() {
    return this.prisma.contact.findMany({ orderBy: { createdAt: 'desc' } }).then((items) => items.map((item) => this.present('contacts', item)));
  }

  async dashboard() {
    const [projects, services, experiences, education, skills, testimonials, blogs, contacts] = await Promise.all([
      this.prisma.project.count(), this.prisma.service.count(), this.prisma.experience.count(), this.prisma.education.count(),
      this.prisma.skill.count(), this.prisma.testimonial.count(), this.prisma.blog.count(), this.prisma.contact.count(),
    ]);
    return { projects, services, experiences, education, skills, testimonials, blogs, contacts };
  }

  private pick(body: Record<string, any>, allowed: readonly string[]) {
    return Object.fromEntries(Object.entries(body || {}).filter(([key]) => allowed.includes(key)));
  }

  private normalize(name: string, body: Record<string, any>, creating: boolean) {
    const config = this.config(name);
    const fields: string[] = [...config.fields];
    if (name === 'blogs') fields.push('content');
    const data = this.pick(body, fields);
    if (name === 'contacts' && body.reply_message !== undefined) data.replyMessage = body.reply_message;
    if (name === 'blogs' && body.imageUrl) data.imageUrl = body.imageUrl;
    if (name === 'testimonials') {
      if (body.avatarUrl) data.avatarUrl = body.avatarUrl;
      if (data.rating !== undefined) data.rating = Number(data.rating);
    }
    if (name === 'skills' && data.percent !== undefined) data.percent = Number(data.percent);
    if (name === 'blogs' && data.readTime !== undefined) data.readTime = Number(data.readTime);
    if (data.sortOrder !== undefined) data.sortOrder = Number(data.sortOrder);
    if (name === 'contacts' && data.replied !== undefined) data.replied = data.replied === true || data.replied === 'true';
    if (name === 'blogs' && data.content === undefined && creating) data.content = [];
    if (name === 'blogs' && typeof data.content === 'string') {
      const text = data.content.trim();
      if (text.startsWith('[')) {
        try {
          const blocks = JSON.parse(text);
          if (Array.isArray(blocks)) data.content = blocks;
        } catch {
          // Treat invalid JSON as regular paragraph text below.
        }
      }
      if (typeof data.content === 'string') {
        data.content = text ? text.split(/\r?\n\s*\r?\n/).filter(Boolean).map((paragraph: string) => ({ type: 'p', text: paragraph.trim() })) : [];
      }
    }
    if (name === 'skills' && data.percent !== undefined && (!Number.isInteger(data.percent) || data.percent < 0 || data.percent > 100)) throw new BadRequestException('A percentagem deve ser um inteiro entre 0 e 100.');
    if (name === 'testimonials' && data.rating !== undefined && (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5)) throw new BadRequestException('A classificação deve ser um inteiro entre 1 e 5.');
    if (name === 'blogs' && data.readTime !== undefined && (!Number.isInteger(data.readTime) || data.readTime < 1)) throw new BadRequestException('O tempo de leitura deve ser um inteiro positivo.');
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'number' && !Number.isFinite(value)) throw new BadRequestException(`Valor inválido para ${key}.`);
      if (typeof value === 'string' && value.length > 20000) throw new BadRequestException(`O campo ${key} excede o limite permitido.`);
    }
    if (name === 'contacts') {
      if (typeof data.email === 'string' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new BadRequestException('Email inválido.');
      if (creating) delete data.replyMessage;
    }
    return data;
  }
}
