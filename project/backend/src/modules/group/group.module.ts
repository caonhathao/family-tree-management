import { Module } from '@nestjs/common';
import { GroupController } from './group.controller';
import { GroupService } from './group.service';
import { MemberModule } from '../members/members.module';

@Module({
  imports: [MemberModule],
  controllers: [GroupController],
  providers: [GroupService],
})
export class GroupModule {}
