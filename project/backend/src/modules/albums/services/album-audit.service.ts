import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  DELETE_TYPE,
  IDeleteItemListDto,
  INewAlbumDto,
} from '../dto/album.dto';
import { Exception } from 'src/common/messages/messages.response';
import { IBaseAlbumData } from '../types/album-response.type';

@Injectable()
export class AlbumAuditService {
  constructor(private prisma: PrismaService) {}

  async createAlbum(
    userId: string,
    data: INewAlbumDto,
  ): Promise<IBaseAlbumData[]> {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          id: userId,
        },
        select: {
          id: true,
        },
      });
      if (!user) throw new NotFoundException(Exception.NOT_EXIST);

      const result = await this.prisma.album.create({
        data: {
          createdBy: userId,
          title: data.name,
          description: data.desc,
          mediaId: data.listItem,
        },
        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });

      if (!result) throw new ForbiddenException(Exception.BAD_REQUEST);

      return [result];
    } catch (err) {
      console.log('album service failed: ', err);
      throw err;
    }
  }

  async deleteAlbum(userId: string, data: IDeleteItemListDto): Promise<number> {
    try {
      if (!data) throw new BadRequestException(Exception.NOT_EXIST);
      if (data.type == DELETE_TYPE.ALBUM) {
        const result = await this.prisma.album.deleteMany({
          where: {
            id: {
              in: data.id,
            },
          },
        });
        return result.count;
      } else if (data.type == DELETE_TYPE.MEDIA) {
        const result = await this.prisma.media.deleteMany({
          where: {
            id: {
              in: data.id,
            },
          },
        });
        return result.count;
      } else {
        throw new BadRequestException(Exception.BAD_REQUEST);
      }
    } catch (err) {
      console.log('album service failed: ', err);
      throw err;
    }
  }
}
