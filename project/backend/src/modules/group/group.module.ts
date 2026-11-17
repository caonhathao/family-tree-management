import { Module } from '@nestjs/common';
import { GroupFamilyController } from './group.controller';
import { GroupFamilyService } from './group.service';
import { GroupMemberModule } from '../members/members.module';

@Module({
  imports: [GroupMemberModule],
  controllers: [GroupFamilyController],
  providers: [GroupFamilyService],
})
export class GroupFamilyModule {}
