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
import { TreeDeleteService } from './services/tree-delete.service';
import { TreeGetService } from './services/tree-get.service';
import { TreePutService } from './services/tree-put.service';

@Injectable()
export class TreeService {
  constructor(
    private prisma: PrismaService,
    private treeDeleteService: TreeDeleteService,
    private treeGetService: TreeGetService,
    private treePutService: TreePutService,
  ) {}

  async getTreeData(...args: [string, string]): Promise<ITreeDetailData> {
    return this.treeGetService.getTreeData(...args);
  }

  async deleteTreeData(
    ...args: [string, string, string]
  ): Promise<{ id: string }> {
    return this.treeDeleteService.deleteTreeData(...args);
  }

  async updateTreeInfo(
    ...args: [string, string, ITreeDto]
  ): Promise<ITreeInfo> {
    return this.treePutService.updateTreeInfo(...args);
  }

  async syncTreeData(
    ...args: [string, string, TreeDto]
  ): Promise<ITreeSyncData> {
    return this.treePutService.syncTreeData(...args);
  }
}
