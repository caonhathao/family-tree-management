import { Injectable } from '@nestjs/common';
import { MEMBER_ROLE } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateGroupFamilyDto } from '../dto/create-group.dto';
import { IGroupData } from '../types/group-response.type';

@Injectable()
export class GroupNewService {
  constructor(private prisma: PrismaService) {}
  async create(
    userId: string,
    data: CreateGroupFamilyDto,
  ): Promise<IGroupData> {
    //console.log(data);
    try {
      const newGroup = await this.prisma.group.create({
        data: {
          name: data.name,
          description: data.description,
          ownerId: userId,
        },
        select: { id: true, name: true, description: true },
      });
      // Add creator as owner of the new group
      await this.prisma.member.create({
        data: {
          groupId: newGroup.id,
          userId: userId,
          role: data.role || MEMBER_ROLE.OWNER,
        },
      });
      //console.log('new member at create group family service: ', newMember);
      return newGroup;
    } catch (err) {
      console.log('err at create group family service:', err);
      throw err;
    }
  }
}
