import { Injectable } from '@nestjs/common';
import { ContentStoreService } from '../shared/content-store.service';

@Injectable()
export class DashboardService {
  constructor(private readonly content: ContentStoreService) {}
  getSummary() { return this.content.dashboard(); }
}
