import { Injectable } from '@nestjs/common';
import { AlbumGetService } from './services/album-get.service';
import { AlbumAuditService } from './services/album-audit.service';
import { IAlbumDetail, IBaseAlbumData } from './types/album-response.type';
import { IDeleteItemListDto, INewAlbumDto } from './dto/album.dto';

// It contains the main business logic and calls Prisma to interact with PostgreSQL.
@Injectable()
export class AlbumService {
  constructor(
    private albumGetService: AlbumGetService,
    private albumAuditService: AlbumAuditService,
  ) {}

  getAll(...args: [string]): Promise<IBaseAlbumData[]> {
    return this.albumGetService.getAll(...args);
  }

  getOne(...args: [string, string]): Promise<IAlbumDetail> {
    return this.albumGetService.getOne(...args);
  }

  createAlbum(
    ...args: [string, data: INewAlbumDto]
  ): Promise<IBaseAlbumData[]> {
    return this.albumAuditService.createAlbum(...args);
  }

  deleteAlbum(...args: [string, data: IDeleteItemListDto]): Promise<number> {
    return this.albumAuditService.deleteAlbum(...args);
  }
}
