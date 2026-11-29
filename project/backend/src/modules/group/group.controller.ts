import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { GroupService } from './group.service';
import { MemberService } from '../members/members.service';
import { GetCurrentUserId } from 'src/common/decorators/get-user-id.decorator';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { UpdateGroupFamilyDto } from './dto/update-group.dto';
import { CreateGroupFamilyDto } from './dto/create-group.dto';
import { PinMemberDto } from './dto/pin-member.dto';
import { AtGuard } from '../auth/guards/auth.guard';
import { GroupLeaderGuard } from 'src/common/guards/leader.guard';
import { IsLeader } from 'src/common/decorators/leader.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UpdateGroupMemberDto } from '../members/dto/update-group-member.dto';
import { ApiDataResponse, HttpStatus } from 'src/common/constants/api';
import {
  IGroupData,
  IGroupDetail,
  IJoinGroupData,
} from './types/group-response.type';

@ApiTags('group')
@ApiBearerAuth()
@Controller('group')
export class GroupController {
  constructor(
    private readonly groupService: GroupService,
    private readonly memberService: MemberService,
  ) {}

  @Post()
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Create a new group family' })
  @ApiResponse({
    status: 201,
    description: 'Group family created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createGroupFamily(
    @GetCurrentUserId() userId: string,
    @Body() data: CreateGroupFamilyDto,
  ): Promise<ApiDataResponse<IGroupData>> {
    // console.log('userId:', userId);
    // console.log('data:', data);
    const groupFamily = await this.groupService.create(userId, data);
    return ResponseFactory.success({
      data: groupFamily,
      code: HttpStatus.CREATED,
      message: ValidMessageResponse.CREATED,
    });
  }

  @Patch(':id')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Update a group family' })
  @ApiParam({ name: 'id', description: 'Group family ID' })
  @ApiResponse({
    status: 200,
    description: 'Group family updated successfully',
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Group family not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateGroupFamily(
    @GetCurrentUserId() userId: string,
    @Param('id') groupId: string,
    @Body() data: UpdateGroupFamilyDto,
  ): Promise<ApiDataResponse<IGroupData>> {
    const groupFamily = await this.groupService.update(userId, groupId, data);
    return ResponseFactory.success({
      data: groupFamily,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Get(':id')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Get a group family by ID' })
  @ApiParam({ name: 'id', description: 'Group family ID' })
  @ApiResponse({
    status: 200,
    description: 'Group family retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Group family not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getGroupFamily(
    @GetCurrentUserId() userId: string,
    @Param('id') groupId: string,
  ): Promise<ApiDataResponse<IGroupDetail>> {
    const groupFamily = await this.groupService.getOne(userId, groupId);
    return ResponseFactory.success({
      data: groupFamily,
      message: ValidMessageResponse.GETTED,
    });
  }

  // @Delete(':id/quit')
  // @UseGuards(AtGuard)
  // @ApiOperation({ summary: 'Quit a group family ' })
  // @ApiParam({ name: 'id', description: 'Group family ID' })
  // @ApiResponse({
  //   status: 200,
  //   description: 'Quit group family successfully',
  // })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // @ApiResponse({ status: 404, description: 'Group family not found' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // async quitGroupFamily(
  //   @GetCurrentUserId() userId: string,
  //   @Param('id') groupId: string,
  // ): Promise<ApiDataResponse<IQuitGroupData>> {
  //   const result = await this.groupService.quitGroup(userId, groupId);
  //   return ResponseFactory.success({
  //     data: result,
  //     message: ValidMessageResponse.DELETED,
  //   });
  // }

  @Patch(':id/pin')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Pin a family member to current user in group' })
  @ApiParam({ name: 'id', description: 'Group family ID' })
  @ApiResponse({ status: 200, description: 'Member pinned successfully' })
  @ApiResponse({ status: 404, description: 'Group not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async pinMember(
    @GetCurrentUserId() userId: string,
    @Param('id') groupId: string,
    @Body() data: PinMemberDto,
  ): Promise<ApiDataResponse<{ pinnedMemberId: string | null }>> {
    const result = await this.groupService.pinMember(
      userId,
      groupId,
      data.familyMemberId ?? null,
    );
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Post('join')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Join a group family using invitation token' })
  @ApiQuery({
    name: 'token',
    description: 'Invitation token to join group family',
    example: 'abc123token',
  })
  @ApiResponse({ status: 200, description: 'Successfully joined group family' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  @ApiResponse({ status: 409, description: 'Already a member of this group' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async joinGroupFamily(
    @GetCurrentUserId() userId: string,
    @Query('token') code: string,
  ): Promise<ApiDataResponse<IJoinGroupData>> {
    const groupFamily = await this.groupService.joinGroup(code, userId);
    return ResponseFactory.success({
      code: HttpStatus.OK,
      data: groupFamily,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Patch(':groupId/transfer-ownership')
  @UseGuards(AtGuard, RolesGuard, GroupLeaderGuard)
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
  async transferOwnership(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Body() data: UpdateGroupMemberDto,
  ) {
    const result = await this.memberService.changeLeader(userId, groupId, data);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }
}
