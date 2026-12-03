import { Injectable, NotFoundException } from '@nestjs/common';
import { LINEAGE_TYPE } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { ITreeDetailData } from '../types/tree-response.type';

@Injectable()
export class TreeGetService {
  constructor(private prisma: PrismaService) {}

  async getTreeData(userId: string, groupId: string): Promise<ITreeDetailData> {
    try {
      //check validation
      if (!isUUID(groupId, 'all') || !isUUID(userId, 'all')) {
        throw new NotFoundException(Exception.NOT_EXIST);
      }

      const tree = await this.prisma.tree.findFirst({
        where: {
          groupId: groupId,
          group: {
            members: {
              some: {
                userId: userId,
              },
            },
          },
        },
        select: {
          id: true,
          name: true,
          description: true,
          lineageType: true,
        },
      });
      if (tree !== null) {
        const nodes = await this.prisma.node.findMany({
          where: { treeId: tree.id },
          select: {
            id: true,
            treeId: true,
            fullName: true,
            gender: true,
            dateOfBirth: true,
            dateOfDeath: true,
            isAlive: true,
            generation: true,
            position: true,
          },
        });
        const relationships = await this.prisma.relationship.findMany({
          where: { treeId: tree.id },
          select: {
            id: true,
            fromNodeId: true,
            toNodeId: true,
            type: true,
          },
        });
        return {
          nodes: nodes.map((m) => ({
            ...m,
            localId: m.id,
            position: m.position as { x: number; y: number },
          })),
          relationships: relationships.map((r) => ({
            ...r,
            localId: r.id,
          })),
          tree: {
            ...tree,
            localId: tree.id,
          },
        };
      }
      return {
        nodes: [],
        relationships: [],
        tree: {
          localId: '',
          name: '',
          description: '',
          lineageType: LINEAGE_TYPE.PATRIARCHAL,
        },
      };
    } catch (err) {
      console.error('err at get tree data service:', err);
      throw err;
    }
  }
}
