import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Exception } from 'src/common/messages/messages.response';
import { isUUID } from 'class-validator';
import { LINEAGE_TYPE, TYPE_RELATIONSHIP } from '@prisma/client';
import {
  ITreeDetailData,
  ITreeInfo,
  ITreeRelationData,
  ITreeSyncData,
} from './types/tree-response.type';
import { TreeDto, INodeDto, ITreeDto } from './dto/create-tree.dto';

@Injectable()
export class TreeService {
  constructor(private prisma: PrismaService) {}

  async syncTreeData(
    userId: string,
    groupId: string,
    data: TreeDto,
  ): Promise<ITreeSyncData> {
    try {
      //check validation
      if (!isUUID(groupId, 'all')) {
        throw new NotFoundException(Exception.NOT_EXIST);
      }
      const syncTree = await this.prisma.$transaction(async (tx) => {
        // handle tree data first
        const tree = await tx.tree.upsert({
          where: { id: data.tree.localId },
          update: {
            name: data.tree.name,
            description: data.tree.description as string,
            ownerId: userId,
            groupId: groupId,
            lineageType: data.tree.lineageType as LINEAGE_TYPE,
          },
          select: {
            id: true,
            name: true,
            description: true,
            lineageType: true,
          },
          create: {
            id: data.tree.localId,
            name: data.tree.name,
            description: data.tree.description as string,
            ownerId: userId,
            groupId: groupId,
            lineageType: data.tree.lineageType as LINEAGE_TYPE,
          },
        });
        // handle member data
        //remove old members if they were deleted in current
        const incomingMemberIds = data.members.map((m) => m.localId);
        await tx.node.deleteMany({
          where: {
            familyId: tree.id,
            id: { notIn: incomingMemberIds },
          },
        });
        const mappingMember = {};
        const saveMembers: INodeDto[] = [];
        for (const m of data.members) {
          const savedMember = await tx.node.upsert({
            where: { id: m.localId },
            update: {
              fullName: m.fullName,
              gender: m.gender,
              dateOfBirth: m.dateOfBirth ? new Date(m.dateOfBirth) : undefined,
              dateOfDeath: m.dateOfDeath ? new Date(m.dateOfDeath) : undefined,
              isAlive: m.isAlive,
              generation: m.generation,
              position: m.position as { x: number; y: number } | undefined,
            },
            select: {
              id: true,
              fullName: true,
              gender: true,
              dateOfBirth: true,
              dateOfDeath: true,
              isAlive: true,
              generation: true,
              position: true,
            },
            create: {
              id: m.localId,
              treeId: tree.id,
              fullName: m.fullName,
              gender: m.gender,
              dateOfBirth: m.dateOfBirth ? new Date(m.dateOfBirth) : undefined,
              dateOfDeath: m.dateOfDeath ? new Date(m.dateOfDeath) : undefined,
              isAlive: m.isAlive,
              generation: m.generation,
              position: m.position as { x: number; y: number } | undefined,
            },
          });
          mappingMember[m.localId] = savedMember.id;
          saveMembers.push({
            localId: m.localId,
            fullName: savedMember.fullName,
            gender: savedMember.gender,
            generation: savedMember.generation,
            dateOfBirth: savedMember.dateOfBirth?.toISOString(),
            dateOfDeath: savedMember.dateOfDeath?.toISOString(),
            isAlive: savedMember.isAlive,
            position: savedMember.position
              ? (savedMember.position as { x: number; y: number })
              : undefined,
          });
        }

        //handle relation data
        await tx.relationship.deleteMany({ where: { treeId: tree.id } });

        const savedRelations: ITreeRelationData[] = [];
        for (const r of data.relationships) {
          const rel = await tx.relationship.create({
            data: {
              fromNodeId: mappingMember[r.fromNodeId] as string,
              toNodeId: mappingMember[r.toNodeId] as string,
              type: r.type as TYPE_RELATIONSHIP,
              treeId: tree.id,
            },
          });
          savedRelations.push({
            localId: r.localId,
            fromNodeId: rel.fromNodeId,
            toNodeId: rel.toNodeId,
            type: rel.type,
          });
        }

        const allNodes = await tx.node.findMany({
          where: { treeId: tree.id },
        });

        return {
          tree,
          nodes: allNodes.map((m) => ({
            ...m,
            localId: m.id,
            position: m.position as { x: number; y: number },
          })),
          relationships: savedRelations,
        };
      });
      return syncTree;
    } catch (err) {
      console.error('err at sync tree data service:', err);
      throw err;
    }
  }

  async getTreeData(userId: string, groupId: string): Promise<ITreeDetailData> {
    try {
      //check validation
      if (!isUUID(groupId, 'all'))
        throw new NotFoundException(Exception.NOT_EXIST);

      const tree = await this.prisma.tree.findFirst({
        where: { groupId: groupId },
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

  async updateTreeInfo(
    userId: string,
    groupId: string,
    data: ITreeDto,
  ): Promise<ITreeInfo> {
    try {
      //check validation
      if (!isUUID(groupId, 'all'))
        throw new NotFoundException(Exception.NOT_EXIST);
      if (!isUUID(data.localId))
        throw new NotFoundException(Exception.NOT_EXIST);

      const existed = await this.prisma.tree.findFirst({
        where: { id: data.localId, groupId: groupId },
        select: { id: true },
      });
      if (!existed) throw new NotFoundException(Exception.NOT_EXIST);

      const tree = await this.prisma.tree.update({
        where: { id: data.localId },
        data: {
          name: data.name,
          description: data.description as string,
          lineageType: data.lineageType as LINEAGE_TYPE,
        },
        select: {
          id: true,
          name: true,
          description: true,
          lineageType: true,
        },
      });

      return tree;
    } catch (err) {
      console.error('err at update tree info service:', err);
      throw err;
    }
  }

  async deleteTreeData(
    userId: string,
    groupId: string,
    familyId: string,
  ): Promise<{ id: string }> {
    try {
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
