import { Injectable } from '@nestjs/common';
import { UploadMediaDto } from './dto/media.dto';
import { MediaPostService } from './services/media-post.service';
import { IMediaItem } from './types/media.type';

@Injectable()
export class MediaService {
  constructor(private mediaPostService: MediaPostService) {}

  async uploadMedia(
    ...args: [string, UploadMediaDto, Express.Multer.File]
  ): Promise<IMediaItem> {
    return this.mediaPostService.upload(...args);
  }

  async restoreMedia(...args: [string]): Promise<boolean> {
    return this.mediaPostService.restore(...args);
  }
}
