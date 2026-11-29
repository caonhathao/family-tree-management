import { Module } from '@nestjs/common';
import { AlbumController } from './albums.controller';
import { AlbumService } from './albums.service';
import { AlbumAuditService } from './services/album-audit.service';
import { AlbumGetService } from './services/album-get.service';

//Register controllers and services with the NestJS system.
@Module({
  controllers: [AlbumController],
  providers: [AlbumService, AlbumAuditService, AlbumGetService],
  exports: [AlbumService],
})
export class AlbumModule {}
