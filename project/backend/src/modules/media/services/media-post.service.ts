import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UploadMediaDto } from '../dto/media.dto';
import { Exception } from 'src/common/messages/messages.response';
import { IMediaItem } from '../types/media.type';
import { StorageService } from 'src/common/config/storage/storage.service';

@Injectable()
export class MediaPostService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}
  async upload(
    userId: string,
    data: UploadMediaDto,
    file: Express.Multer.File,
  ): Promise<IMediaItem> {
    try {
      const album = await this.prisma.album.findFirst({
        where: {
          id: data.albumId,
        },
        select: {
          title: true,
        },
      });

      let url: string = '';
      if (!album)
        url = await this.storageService.uploadMedia(file, undefined, undefined);
      else
        url = await this.storageService.uploadMedia(
          file,
          album.title,
          undefined,
        );
      const result = await this.prisma.media.create({
        data: {
          albumId: data.albumId,
          createBy: data.userId,
          takenAt: data.takenAt,
          type: data.type,
          url: url,
          description: data.description,
          locationName: data.locationName,
        },
        select: {
          id: true,
          url: true,
          type: true,
          albumId: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });

      if (!result) throw new BadRequestException(Exception.CREATED);
      return result;
    } catch (err) {
      console.log('media service failed: ', err);
      throw err;
    }
  }

  async restore(id: string): Promise<boolean> {
    try {
      if (!id) throw new BadRequestException(Exception.ID_MISSING);
      const media = await this.prisma.media.findFirst({
        where: {
          id: id,
        },
        select: {
          url: true,
          deletedAt: true,
        },
      });
      if (!media?.deletedAt)
        throw new BadRequestException(Exception.BAD_REQUEST);

      const resultRemove = await this.storageService.deleteMedia(media.url);
      if (resultRemove) {
        const media = await this.prisma.media.update({
          where: {
            id: id,
          },
          data: {
            deletedAt: null,
          },
          select: {
            id: true,
          },
        });

        if (media) return true;
        else throw new BadRequestException(Exception.UPDATED);
      } else return false;
    } catch (err) {
      console.log('media post service failed: ', err);
      throw err;
    }
  }
}
