import { Module } from '@nestjs/common';
import { AlbumController } from './albums.controller';
import { AlbumService } from './albums.service';

//Register controllers and services with the NestJS system.
@Module({
  controllers: [AlbumController],
  providers: [AlbumService],
  exports: [AlbumService],
})
export class AlbumModule {}
