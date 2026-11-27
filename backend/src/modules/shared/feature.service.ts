import { ContentStoreService } from './content-store.service';

export class FeatureService {
  constructor(protected readonly content: ContentStoreService, private readonly resource: string) {}

  findAll() { return this.resource === 'contacts' ? this.content.listContacts() : this.content.list(this.resource); }
  create(body: Record<string, any>, file?: Express.Multer.File) { return this.content.create(this.resource, body, file); }
  update(id: string, body: Record<string, any>, file?: Express.Multer.File) { return this.content.update(this.resource, id, body, file); }
  remove(id: string) { return this.content.remove(this.resource, id); }
}
