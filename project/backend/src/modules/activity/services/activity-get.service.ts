import { Injectable, NotFoundException } from '@nestjs/common';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { IActivityList } from '../types/activity.types';

@Injectable()
export class ActivityGetService {
  constructor(private prisma: PrismaService) {}

  async getAll(
    groupId: string,
    page: number,
    limit: number,
  ): Promise<IActivityList> {
    try {
      if (!groupId) throw new NotFoundException(Exception.NOT_EXIST);

      const p = page ?? 1;
      const l = limit ?? 10;
      const res = await this.prisma.activityLog.findMany({
        where: {
          groupId: groupId,
        },
        select: {
          id: true,
          groupId: true,
          actorId: true,
          actorName: true,
          action: true,
          actionType: true,
          targetLabel: true,
          target: true,
          content: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * l,
        take: l,
      });
      return {
        list: res,
        page: p,
        limit: l,
      } as IActivityList;
    } catch (err) {
      console.log('activity service failed: ', err);
      throw err;
    }
  }
}
