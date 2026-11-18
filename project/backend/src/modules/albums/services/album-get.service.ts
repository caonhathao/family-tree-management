import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IBaseAlbumData } from '../dto/album-get.dto';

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
}
