import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { CloudinaryModule } from './storage/cloudinary.module';
import { AuthModule } from './modules/auth/auth.module';
import { SharedModule } from './modules/shared/shared.module';
import { ServicesModule } from './modules/services/services.module';
import { ExperiencesModule } from './modules/experiences/experiences.module';
import { EducationModule } from './modules/education/education.module';
import { SkillsModule } from './modules/skills/skills.module';
import { TestimonialsModule } from './modules/testimonials/testimonials.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { SettingsModule } from './modules/settings/settings.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({ imports: [
  PrismaModule, CloudinaryModule, AuthModule, SharedModule, ProjectsModule,
  ServicesModule, ExperiencesModule, EducationModule, SkillsModule,
  TestimonialsModule, BlogsModule, ContactsModule, SettingsModule, DashboardModule,
] })
export class AppModule {}
