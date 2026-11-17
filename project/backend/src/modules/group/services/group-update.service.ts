import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MEMBER_ROLE } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateGroupFamilyDto } from '../dto/update-group.dto';
import { GroupData } from '../types/group-response.type';

@Injectable()
export class GroupCreateService {
  constructor(private prisma: PrismaService) {}
  async update(
    userId: string,
    groupId: string,
    data: UpdateGroupFamilyDto,
  ): Promise<GroupData> {
    if (!isUUID(groupId, 'all')) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }
    const groupMember = await this.prisma.groupMember.findFirst({
      where: {
        memberId: userId,
        groupId: groupId,
      },
      select: {
        role: true,
      },
    });

    if (!groupMember || groupMember.role !== MEMBER_ROLE.OWNER) {
      throw new NotFoundException(Exception.NOT_EXIST);
    }

    if (data.name === '') throw new BadRequestException(Exception.BAD_REQUEST);

    const updatedGroup = await this.prisma.group.update({
      where: { id: groupId },
      data: {
        ...data,
      },
      select: {
        id: true,
        name: true,
        description: true,
      },
    });

    return updatedGroup;
  }
}
