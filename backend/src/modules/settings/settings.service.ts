import { Injectable } from '@nestjs/common';
import { ContentStoreService } from '../shared/content-store.service';

@Injectable()
export class SettingsService {
  constructor(private readonly content: ContentStoreService) {}
  findProfile() { return this.content.getSettings(); }
  updateProfile(body: Record<string, any>) { return this.content.updateSettings(body); }
}
