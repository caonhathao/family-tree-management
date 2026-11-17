import { Injectable } from '@nestjs/common';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto';
import { IGroupMemberData } from './types/member-response.type';
import { MemberRemoveService } from './services/member-remove.service';
import { MemberRoleService } from './services/member-role.service';

@Injectable()
export class MemberService {
  constructor(
    private memberRemoveService: MemberRemoveService,
    private memberRoleService: MemberRoleService,
  ) {}

  updateRole(
    ...args: [string, string, UpdateGroupMemberDto]
  ): Promise<IGroupMemberData> {
    return this.memberRoleService.updateRole(...args);
  }

  changeLeader(
    ...args: [string, string, UpdateGroupMemberDto]
  ): Promise<IGroupMemberData> {
    return this.memberRoleService.changeLeader(...args);
  }

  removeMember(...args: [string, string, string]): Promise<{ count: number }> {
    return this.memberRemoveService.removeMember(...args);
  }
}
