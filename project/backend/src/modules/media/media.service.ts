import { Injectable } from '@nestjs/common';
import { AssignMediaDto, UploadMediaDto } from './dto/media.dto';
import { MediaPostService } from './services/media-post.service';
import { IMediaAssign, IMediaItem } from './types/media.type';
import { MediaPatchService } from './services/media-patch.service';
import { VISIBLE } from '@prisma/client';
import { MediaDeleteService } from './services/media-delete.service';

@Injectable()
export class MediaService {
  constructor(
    private mediaPostService: MediaPostService,
    private mediaPatchService: MediaPatchService,
    private mediaDeleteService: MediaDeleteService,
  ) {}

  async uploadMedia(
    ...args: [string, UploadMediaDto, Express.Multer.File]
  ): Promise<IMediaItem> {
    return this.mediaPostService.upload(...args);
  }

  async restoreMedia(...args: [string]): Promise<boolean> {
    return this.mediaPostService.restore(...args);
  }

  async visibleMedia(...args: [string, VISIBLE]): Promise<boolean> {
    return this.mediaPatchService.visible(...args);
  }

  async assignMedia(...args: [string, AssignMediaDto]): Promise<IMediaAssign> {
    return this.mediaPatchService.assign(...args);
  }

  async softDelete(...args: [string, string, string]): Promise<IMediaItem> {
    return this.mediaDeleteService.softDelete(...args);
  }

  async hardDelete(...args: [string, string, string]): Promise<number> {
    return this.mediaDeleteService.hardDelete(...args);
  }
}
