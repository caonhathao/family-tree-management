import { Injectable } from '@nestjs/common';
import { TrashGetService } from './services/trash-get.service';
import { ITrashList } from './types/trash-response.types';

@Injectable()
export class TrashService {
  constructor(private trashGetService: TrashGetService) {}
  async getList(...args: [string]): Promise<ITrashList> {
    return this.trashGetService.list(...args);
  }
}
