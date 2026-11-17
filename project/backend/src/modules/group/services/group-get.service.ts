import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { EVENT_INSTANCE_STATUS } from '@prisma/client';
import { isUUID } from 'class-validator';
import { endOfDay, startOfDay } from 'date-fns';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { GroupDetail, GroupListEntry } from '../types/group-response.type';

@Injectable()
export class GroupGetService {
  constructor(private prisma: PrismaService) {}
  async getOne(userId: string, groupId: string): Promise<GroupDetail> {
    if (!isUUID(groupId, 'all')) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }
    //check group exist
    const group = await this.prisma.group.findFirst({
      where: {
        id: groupId,
        groupMembers: {
          some: { memberId: userId },
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        tree: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        groupMembers: {
          select: {
            member: {
              select: {
                userProfile: {
                  select: {
                    id: true,
                    userId: true,
                    fullName: true,
                    avatar: true,
                  },
                },
              },
            },
            role: true,
            pinnedMemberId: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!group) throw new NotFoundException(Exception.NOT_EXIST);
    return group;
  }

  async getAll(userId: string): Promise<GroupListEntry[]> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException(Exception.UNAUTHORIZED);
    }

    const groups = await this.prisma.group.findMany({
      where: { groupMembers: { some: { memberId: userId } } },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const membershipWhere = {
      group: { groupMembers: { some: { memberId: userId } } },
    };

    const [eventGroups, todayEventGroups] = await Promise.all([
      this.prisma.event.groupBy({
        by: ['groupId'],
        where: membershipWhere,
        _count: { _all: true },
      }),
      this.prisma.eventInstance.findMany({
        where: {
          startTime: { lte: endOfDay(new Date()) },
          endTime: { gte: startOfDay(new Date()) },
          status: {
            notIn: [
              EVENT_INSTANCE_STATUS.CANCELLED,
              EVENT_INSTANCE_STATUS.SKIPPED,
            ],
          },
          event: membershipWhere,
        },
        select: { event: { select: { groupId: true } } },
        distinct: ['eventId'],
        orderBy: { eventId: 'asc' },
      }),
    ]);

    const eventGroupIds = new Set(eventGroups.map((row) => row.groupId));
    const todayEventGroupIds = new Set(
      todayEventGroups.map((row) => row.event.groupId),
    );

    return groups.map((group) => ({
      ...group,
      in_event: eventGroupIds.has(group.id),
      hasEventToday: todayEventGroupIds.has(group.id),
    }));
  }
}
