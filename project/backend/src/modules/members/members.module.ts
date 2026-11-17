import { Module } from '@nestjs/common';
import { GroupMemberController } from './members.controller';
import { GroupMemberService } from './members.service';

@Module({
  controllers: [GroupMemberController],
  providers: [GroupMemberService],
})
export class GroupMemberModule {}
