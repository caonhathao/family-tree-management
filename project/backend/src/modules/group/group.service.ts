import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGroupFamilyDto } from './dto/create-group.dto';
import {
  GroupData,
  GroupDetail,
  JoinGroupData,
  QuitGroupData,
} from './types/group-response.type';
import { GroupNewService } from './services/group-new.service';
import { GroupCreateService } from './services/group-update.service';
import { UpdateGroupFamilyDto } from './dto/update-group.dto';
import { GroupGetService } from './services/group-get.service';
import { GroupActivitiesService } from './services/group-activities.service';

@Injectable()
export class GroupFamilyService {
  constructor(
    private prisma: PrismaService,
    private groupNewService: GroupNewService,
    private groupUpdateService: GroupCreateService,
    private groupGetService: GroupGetService,
    private groupActivitiesService: GroupActivitiesService,
  ) {}

  create(...args: [string, CreateGroupFamilyDto]): Promise<GroupData> {
    return this.groupNewService.create(...args);
  }

  update(...args: [string, string, UpdateGroupFamilyDto]): Promise<GroupData> {
    return this.groupUpdateService.update(...args);
  }

  getOne(...args: [string, string]): Promise<GroupDetail> {
    return this.groupGetService.getOne(...args);
  }

  quitGroup(...args: [string, string]): Promise<QuitGroupData> {
    return this.groupActivitiesService.quitGroup(...args);
  }

  joinGroup(...args: [string, string]): Promise<JoinGroupData> {
    return this.groupActivitiesService.joinGroup(...args);
  }

  pinMember(
    ...args: [string, string, string | null]
  ): Promise<{ pinnedMemberId: string | null }> {
    return this.groupActivitiesService.pinMember(...args);
  }
}
