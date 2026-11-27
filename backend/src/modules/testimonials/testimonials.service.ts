import { Injectable } from '@nestjs/common';
import { ContentStoreService } from '../shared/content-store.service';
import { FeatureService } from '../shared/feature.service';

@Injectable()
export class TestimonialsService extends FeatureService {
  constructor(content: ContentStoreService) { super(content, 'testimonials'); }
}
