import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Exception } from 'src/common/messages/messages.response';
import {
  IBaseAlbumData,
  IAlbumDetail,
  IMediaItem,
} from '../types/album-response.type';

@Injectable()
export class AlbumGetService {
  constructor(private prisma: PrismaService) {}
  async getAll(userId: string): Promise<IBaseAlbumData[]> {
    try {
      const data = await this.prisma.album.findMany({
        where: {
          createdBy: userId,
        },
        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });
      if (!data) return [];
      return data;
    } catch (err) {
      console.log('album service failed: ', err);
      throw err;
    }
  }

  async getOne(userId: string, albumId: string): Promise<IAlbumDetail> {
    try {
      const data = await this.prisma.album.findFirst({
        where: {
          id: albumId,
          createdBy: userId,
        },
        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
          Media: {
            select: {
              id: true,
              url: true,
              type: true,
              createdAt: true,
              updatedAt: true,
              deletedAt: true,
            },
          },
        },
      });
      if (!data) throw new NotFoundException(Exception.NOT_EXIST);
      const result: IAlbumDetail = {
        id: data.id,
        list: data.Media as IMediaItem[],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        deletedAt: data.deletedAt,
      };
      return result;
    } catch (err) {
      console.log('album service failed: ', err);
      throw err;
    }
  }
}
