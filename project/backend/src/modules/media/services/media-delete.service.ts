import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IMediaItem } from '../types/media.type';
import { Exception } from 'src/common/messages/messages.response';
import { StorageService } from 'src/common/config/storage/storage.service';

@Injectable()
export class MediaDeleteService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async softDelete(
    userId: string,
    targetId: string,
    mediaId: string,
  ): Promise<IMediaItem> {
    try {
      if (!userId || !mediaId || !targetId)
        throw new BadRequestException(Exception.ID_MISSING);
      if (userId != targetId)
        throw new BadRequestException(Exception.PEMRISSION);
      const deleteDate = new Date();
      const result = await this.prisma.media.update({
        where: {
          id: mediaId,
        },
        data: {
          deletedAt: deleteDate,
        },
        select: {
          id: true,
          url: true,
          type: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });
      if (!result) throw new BadRequestException(Exception.UPDATED);
      return result;
    } catch (err) {
      console.log('media service failed: ', err);
      throw err;
    }
  }

  async hardDelete(
    userId: string,
    targetId: string,
    mediaId: string,
  ): Promise<number> {
    if (!userId || !mediaId || !targetId)
      throw new BadRequestException(Exception.ID_MISSING);
    if (userId != targetId) throw new BadRequestException(Exception.PEMRISSION);

    const media = await this.prisma.media.findFirst({
      where: {
        id: mediaId,
      },
      select: {
        url: true,
      },
    });

    if (!media) throw new NotFoundException(Exception.NOT_EXIST);
    const result = await this.storageService.deleteMedia(media.url);

    if (!result) throw new BadRequestException(Exception.DELETED);
    const item = await this.prisma.media.deleteMany({
      where: {
        id: mediaId,
      },
    });

    return item.count;
  }
}
