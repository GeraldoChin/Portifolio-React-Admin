import { Global, Module } from '@nestjs/common';
import { CloudinaryModule } from '../../storage/cloudinary.module';
import { ContentStoreService } from './content-store.service';

@Global()
@Module({ imports: [CloudinaryModule], providers: [ContentStoreService], exports: [ContentStoreService] })
export class SharedModule {}
