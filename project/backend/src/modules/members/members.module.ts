import { Module } from '@nestjs/common';
import { MemberController } from './members.controller';
import { MemberService } from './members.service';
import { MemberRoleService } from './services/member-role.service';
import { MemberRemoveService } from './services/member-remove.service';

@Module({
  controllers: [MemberController],
  providers: [MemberService, MemberRoleService, MemberRemoveService],
  exports: [MemberService],
})
export class MemberModule {}
