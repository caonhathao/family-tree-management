import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaDeleteService } from './services/media-delete.service';
import { MediaPatchService } from './services/media-patch.service';
import { MediaPostService } from './services/media-post.service';
import { StorageService } from 'src/common/config/storage/storage.service';

@Module({
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaDeleteService,
    MediaPatchService,
    MediaPostService,
    StorageService,
  ],
  exports: [MediaService],
})
export class MediaModule {}
