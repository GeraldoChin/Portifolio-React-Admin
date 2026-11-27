import { Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, ParseUUIDPipe, Patch, Post, Put, UploadedFile, UseGuards, UseInterceptors, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { BlogsService } from './blogs.service';

const imageUpload = FileInterceptor('image', { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const imagePipe = new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ })], fileIsRequired: false });

@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogs: BlogsService) {}
  @Get() findAll() { return this.blogs.findAll(); }
  @Post() @UseGuards(JwtAuthGuard) @UseInterceptors(imageUpload)
  create(@Body() dto: CreateBlogDto, @UploadedFile(imagePipe) image?: Express.Multer.File) { return this.blogs.create(dto, image); }
  @Put(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(imageUpload)
  put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBlogDto, @UploadedFile(imagePipe) image?: Express.Multer.File) { return this.blogs.update(id, dto, image); }
  @Patch(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(imageUpload)
  patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBlogDto, @UploadedFile(imagePipe) image?: Express.Multer.File) { return this.blogs.update(id, dto, image); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.blogs.remove(id); }
}
