import { Module } from '@nestjs/common';
import { GroupController } from './group.controller';
import { GroupService } from './group.service';
import { MemberModule } from '../members/members.module';
import { GroupActivitiesService } from './services/group-activities.service';
import { GroupGetService } from './services/group-get.service';
import { GroupNewService } from './services/group-new.service';
import { GroupUpdateService } from './services/group-update.service';

@Module({
  imports: [MemberModule],
  controllers: [GroupController],
  providers: [
    GroupService,
    GroupActivitiesService,
    GroupGetService,
    GroupNewService,
    GroupUpdateService,
  ],
})
export class GroupModule {}
