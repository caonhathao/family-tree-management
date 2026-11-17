import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MEMBER_ROLE } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { IRemoveMemberData } from '../types/member-response.type';

@Injectable()
export class MemberRemoveService {
  constructor(private prisma: PrismaService) {}
  async removeMember(
    userId: string,
    groupId: string,
    memberId: string,
  ): Promise<IRemoveMemberData> {
    try {
      if (!isUUID(groupId, 'all'))
        throw new NotFoundException(Exception.NOT_EXIST);
      if (!isUUID(memberId, 'all'))
        throw new NotFoundException(Exception.NOT_EXIST);

      //check validation: requester (defined by userId) and target (defined by memberId) is in the same group
      const members = await this.prisma.groupMember.findMany({
        where: {
          groupId: groupId,
          memberId: { in: [userId, memberId] },
        },
      });

      if (!members || members.length === 0)
        throw new NotFoundException(Exception.NOT_EXIST);

      const target = members.find((m) => m.memberId === memberId);
      if (target && target.role === MEMBER_ROLE.OWNER)
        throw new ForbiddenException(Exception.PEMRISSION);

      return await this.prisma.groupMember.deleteMany({
        where: {
          groupId: groupId,
          memberId: memberId,
        },
      });
    } catch (err) {
      console.log('remove member service', err);
      throw err;
    }
  }
}
