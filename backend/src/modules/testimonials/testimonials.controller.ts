import { Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, ParseUUIDPipe, Patch, Post, Put, UploadedFile, UseGuards, UseInterceptors, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { TestimonialsService } from './testimonials.service';

const avatarUpload = FileInterceptor('avatar', { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const imagePipe = new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ })], fileIsRequired: false });

@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}
  @Get() findAll() { return this.testimonials.findAll(); }
  @Post() @UseGuards(JwtAuthGuard) @UseInterceptors(avatarUpload)
  create(@Body() dto: CreateTestimonialDto, @UploadedFile(imagePipe) avatar?: Express.Multer.File) { return this.testimonials.create(dto, avatar); }
  @Put(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(avatarUpload)
  put(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTestimonialDto, @UploadedFile(imagePipe) avatar?: Express.Multer.File) { return this.testimonials.update(id, dto, avatar); }
  @Patch(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(avatarUpload)
  patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTestimonialDto, @UploadedFile(imagePipe) avatar?: Express.Multer.File) { return this.testimonials.update(id, dto, avatar); }
  @Delete(':id') @UseGuards(JwtAuthGuard) remove(@Param('id', ParseUUIDPipe) id: string) { return this.testimonials.remove(id); }
}
