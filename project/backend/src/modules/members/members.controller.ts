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

@ApiTags('group-member')
@ApiBearerAuth()
@UseGuards(AtGuard, RolesGuard, GroupLeaderGuard)
@Controller('group-member')
export class GroupMemberController {
  constructor(private readonly memberService: MemberService) {}

  @Patch(':groupId')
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
    @Param('groupId') groupId: string,
    @Body() data: UpdateGroupMemberDto,
  ): Promise<IGroupMemberResponse> {
    const result = await this.memberService.updateRole(userId, groupId, data);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Patch('leader/:groupId')
  @ApiOperation({ summary: 'Change group leader' })
  @ApiParam({ name: 'groupId', description: 'Group ID' })
  @ApiResponse({
    status: 200,
    description: 'Group leader changed successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Only current leader can change leader',
  })
  @ApiResponse({ status: 404, description: 'Group or member not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @IsLeader()
  async changeGroupMemberLeader(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Body() data: UpdateGroupMemberDto,
  ): Promise<IGroupMemberResponse> {
    const result = await this.memberService.changeLeader(userId, groupId, data);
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
