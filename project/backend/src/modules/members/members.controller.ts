import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GetCurrentUserId } from 'src/common/decorators/get-user-id.decorator';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { AtGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { IsLeader } from 'src/common/decorators/leader.decorator';
import { GroupLeaderGuard } from 'src/common/guards/leader.guard';
import {
  IGroupMemberResponse,
  IRemoveMemberResponse,
} from './types/member-response.type';
import { MemberService } from './members.service';

@ApiTags('member')
@ApiBearerAuth()
@UseGuards(AtGuard, RolesGuard, GroupLeaderGuard)
@Controller('member')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Patch(':membershipId')
  @ApiOperation({ summary: 'Update group member role' })
  @ApiParam({ name: 'groupId', description: 'Group ID' })
  @ApiResponse({
    status: 200,
    description: 'Group member role updated successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Group or member not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @IsLeader()
  async updateGroupMemberRole(
    @GetCurrentUserId() userId: string,
    @Param('membershipId') membershipId: string,
    @Body() data: UpdateGroupMemberDto,
  ): Promise<IGroupMemberResponse> {
    const result = await this.memberService.updateRole(
      userId,
      membershipId,
      data,
    );
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Delete(':groupId/:memberId')
  @ApiOperation({ summary: 'Remove member from group' })
  @ApiParam({ name: 'groupId', description: 'Group ID' })
  @ApiParam({ name: 'memberId', description: 'Member ID to remove' })
  @ApiResponse({ status: 200, description: 'Member removed successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Group or member not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @IsLeader()
  async removeMember(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Param('memberId') memberId: string,
  ): Promise<IRemoveMemberResponse> {
    const result = await this.memberService.removeMember(
      userId,
      groupId,
      memberId,
    );
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.DELETED,
    });
  }
}
