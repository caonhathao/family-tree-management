import { BadRequestException, Injectable } from '@nestjs/common';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { ITrashList } from '../types/trash-response.types';

@Injectable()
export class TrashGetService {
  constructor(private prisma: PrismaService) {}
  async list(userId: string): Promise<ITrashList> {
    try {
      if (!userId) throw new BadRequestException(Exception.PEMRISSION);
      const list = await this.prisma.media.findMany({
        where: {
          createBy: userId,
          deletedAt: {
            not: null,
          },
        },
        select: {
          id: true,
          url: true,
          createdAt: true,
          deletedAt: true,
        },
        orderBy: {
          deletedAt: 'desc',
        },
      });
      return {
        list: list ?? [],
      };
    } catch (err) {
      console.log('trash service failed:', err);
      throw err;
    }
  }
}
