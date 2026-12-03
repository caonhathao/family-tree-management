import { Injectable, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TreeDeleteService {
  constructor(private prisma: PrismaService) {}
  async deleteTreeData(
    userId: string,
    groupId: string,
    familyId: string,
  ): Promise<{ id: string }> {
    try {
      if (
        !isUUID(groupId, 'all') ||
        !isUUID(userId, 'all') ||
        !isUUID(familyId, 'all')
      ) {
        throw new NotFoundException(Exception.NOT_EXIST);
      }

      const tree = await this.prisma.$transaction(async (tx) => {
        //delete tree
        const deletedFamily = await tx.tree.delete({
          where: { id: familyId, groupId: groupId },
          select: {
            id: true,
          },
        });
        return deletedFamily;
      });
      return tree;
    } catch (err) {
      console.error('err at delete tree data service:', err);
      throw err;
    }
  }
}
