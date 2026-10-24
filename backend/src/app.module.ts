import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectsModule } from './projects/projects.module';
import { CloudinaryModule } from './storage/cloudinary.module';
import { AuthModule } from './auth/auth.module';

@Module({ imports: [PrismaModule, CloudinaryModule, AuthModule, ProjectsModule] })
export class AppModule {}
