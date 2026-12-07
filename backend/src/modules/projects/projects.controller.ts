import { BadRequestException, Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, UseInterceptors, UploadedFiles, ParseUUIDPipe } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { CreateProjectCategoryDto } from './dto/create-project-category.dto';
import { ProjectsService } from './projects.service';

const imageUpload = FilesInterceptor('images', 10, { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const validateImages = (images: Express.Multer.File[] = []) => {
  const allowed = /^image\/(jpeg|png|webp|gif)$/;
  if (images.some((image) => !allowed.test(image.mimetype) || image.size > 5 * 1024 * 1024)) {
    throw new BadRequestException('Envie até 10 imagens JPEG, PNG, WebP ou GIF, com no máximo 5 MB cada.');
  }
};

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get('categories') listCategories() { return this.projects.listCategories(); }

  @Post('categories')
  @UseGuards(JwtAuthGuard)
  createCategory(@Body() dto: CreateProjectCategoryDto) { return this.projects.createCategory(dto); }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard)
  deleteCategory(@Param('id', ParseUUIDPipe) id: string) { return this.projects.deleteCategory(id); }

  @Get() findAll() { return this.projects.findAll(); }
  @Get(':id') findOne(@Param('id', ParseUUIDPipe) id: string) { return this.projects.findOne(id); }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(imageUpload)
  create(@Body() dto: CreateProjectDto, @UploadedFiles() images: Express.Multer.File[] = []) {
    validateImages(images);
    return this.projects.create(dto, images);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(imageUpload)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProjectDto, @UploadedFiles() images: Express.Multer.File[] = []) {
    validateImages(images);
    return this.projects.update(id, dto, images);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) { return this.projects.remove(id); }
}
