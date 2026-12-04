import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.module';
import { CloudinaryService } from '../../storage/cloudinary.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { CreateProjectCategoryDto } from './dto/create-project-category.dto';

const MAX_CATEGORIES = 5;
const MAX_FEATURED_PROJECTS = 4;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService, private readonly cloudinary: CloudinaryService) {}

  findAll() { return this.prisma.project.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }); }

  listCategories() {
    return this.prisma.projectCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { projects: true } } },
    });
  }

  async createCategory(dto: CreateProjectCategoryDto) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('O nome da categoria é obrigatório.');
    const existing = await this.prisma.projectCategory.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
    if (existing) throw new ConflictException('Esta categoria já existe.');
    const count = await this.prisma.projectCategory.count();
    if (count >= MAX_CATEGORIES) throw new BadRequestException(`Pode criar no máximo ${MAX_CATEGORIES} categorias.`);
    return this.prisma.projectCategory.create({ data: { name, sortOrder: count } });
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.projectCategory.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Categoria não encontrada.');
    const usedBy = await this.prisma.project.count({ where: { category: category.name } });
    if (usedBy > 0) throw new ConflictException('Reatribua os projetos desta categoria antes de a apagar.');
    return this.prisma.projectCategory.delete({ where: { id } });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Projeto não encontrado.');
    return project;
  }

  async create(dto: CreateProjectDto, image?: Express.Multer.File) {
    await this.assertCategory(dto.category);
    await this.assertFeaturedLimit(dto.featured);
    const uploaded = image ? await this.cloudinary.upload(image.buffer) : undefined;
    return this.prisma.project.create({ data: { ...dto, techs: dto.techs || [], imageUrl: uploaded?.secure_url, imagePublicId: uploaded?.public_id } });
  }

  async update(id: string, dto: UpdateProjectDto, image?: Express.Multer.File) {
    const current = await this.findOne(id);
    if (dto.category !== undefined) await this.assertCategory(dto.category);
    if (dto.featured === true && !current.featured) await this.assertFeaturedLimit(true);
    const uploaded = image ? await this.cloudinary.upload(image.buffer) : undefined;
    const data: Prisma.ProjectUpdateInput = { ...dto };
    if (uploaded) { data.imageUrl = uploaded.secure_url; data.imagePublicId = uploaded.public_id; }
    const updated = await this.prisma.project.update({ where: { id }, data });
    if (uploaded && current.imagePublicId) await this.cloudinary.remove(current.imagePublicId);
    return updated;
  }

  async remove(id: string) {
    const project = await this.findOne(id);
    const deleted = await this.prisma.project.delete({ where: { id } });
    await this.cloudinary.remove(project.imagePublicId);
    return deleted;
  }

  private async assertCategory(name: string) {
    const category = await this.prisma.projectCategory.findUnique({ where: { name } });
    if (!category) throw new BadRequestException('Selecione uma categoria válida.');
  }

  private async assertFeaturedLimit(featured?: boolean) {
    if (!featured) return;
    const count = await this.prisma.project.count({ where: { featured: true } });
    if (count >= MAX_FEATURED_PROJECTS) {
      throw new BadRequestException(`Pode destacar no máximo ${MAX_FEATURED_PROJECTS} projetos na página inicial.`);
    }
  }
}
