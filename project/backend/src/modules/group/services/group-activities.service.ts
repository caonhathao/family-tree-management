import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MEMBER_ROLE } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { QuitGroupData, JoinGroupData } from '../types/group-response.type';

@Injectable()
export class GroupActivitiesService {
  constructor(private prisma: PrismaService) {}
  async quitGroup(userId: string, groupId: string): Promise<QuitGroupData> {
    try {
      if (!isUUID(groupId, 'all')) {
        throw new NotFoundException(Exception.NOT_EXIST);
      }

      const member = await this.prisma.groupMember.findFirst({
        where: {
          memberId: userId,
          groupId: groupId,
        },
        select: {
          id: true,
          role: true,
        },
      });

      if (!member) throw new NotFoundException(Exception.NOT_EXIST);

      if (member.role === MEMBER_ROLE.OWNER)
        throw new ForbiddenException(Exception.PEMRISSION);
      if (member.role !== MEMBER_ROLE.MEMBER)
        throw new ForbiddenException(Exception.PEMRISSION);

      return await this.prisma.groupMember.delete({
        where: {
          memberId_groupId: {
            memberId: userId,
            groupId: groupId,
          },
        },
        select: {
          id: true,
          memberId: true,
        },
      });
    } catch (err) {
      console.log('failed at quitGroup of group-family service: ', err);
      throw err;
    }
  }

  async pinMember(
    userId: string,
    groupId: string,
    familyMemberId: string | null,
  ): Promise<{ pinnedMemberId: string | null }> {
    if (!isUUID(groupId, 'all')) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }

    const groupMember = await this.prisma.groupMember.findFirst({
      where: {
        memberId: userId,
        groupId: groupId,
      },
      select: {
        id: true,
      },
    });

    if (!groupMember) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }

    await this.prisma.groupMember.update({
      where: { id: groupMember.id },
      data: { pinnedMemberId: familyMemberId },
    });

    return { pinnedMemberId: familyMemberId };
  }

  async joinGroup(token: string, getterId: string): Promise<JoinGroupData> {
    //check token valid
    const invite = await this.prisma.invite.findUnique({
      where: { token },
      select: {
        groupId: true,
        expiresAt: true,
      },
    });
    if (!invite) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }

    if (new Date() > invite.expiresAt) {
      throw new ForbiddenException(Exception.EXPIRED);
    }

    //check user (getter) authorization
    const getter = await this.prisma.user.findFirst({
      where: { id: getterId },
      select: {
        id: true,
      },
    });
    if (!getter) {
      throw new NotFoundException(Exception.UNAUTHORIZED);
    }
    //check if getter is already in the group
    const existedGetter = await this.prisma.groupMember.findFirst({
      where: {
        memberId: getterId,
        groupId: invite.groupId,
      },
      select: {
        id: true,
      },
    });

    if (existedGetter) {
      const member = await this.prisma.groupMember.findFirst({
        where: {
          memberId: getterId,
          groupId: invite.groupId,
        },
        select: {
          id: true,
          groupId: true,
          memberId: true,
          role: true,
        },
      });
      if (!member) throw new NotFoundException(Exception.NOT_EXIST);
      return member;
    }

    //check group exist
    const group = await this.prisma.group.findUnique({
      where: {
        id: invite.groupId,
      },
      select: {
        id: true,
      },
    });

    if (!group) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }

    const newMember = await this.prisma.groupMember.create({
      data: {
        groupId: invite.groupId,
        memberId: getterId,
        role: MEMBER_ROLE.MEMBER,
      },
      select: {
        id: true,
        groupId: true,
        memberId: true,
        role: true,
      },
    });
    if (!newMember) throw new ForbiddenException(Exception.CREATED);
    return newMember;
  }
}
