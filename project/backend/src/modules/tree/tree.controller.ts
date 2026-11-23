import {
  Controller,
  UseGuards,
  Post,
  Param,
  Get,
  Put,
  Delete,
  Body,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { GetCurrentUserId } from 'src/common/decorators/get-user-id.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { AtGuard } from '../auth/guards/auth.guard';
import { ITreeDto, TreeDto } from './dto/create-tree.dto';
import { TreeService } from './tree.service';
import { ApiDataResponse } from 'src/common/constants/api';
import {
  ITreeDetailData,
  ITreeInfo,
  ITreeSyncData,
} from './types/tree-response.type';

@ApiTags('family')
@ApiBearerAuth()
@Controller('family')
@UseGuards(AtGuard, RolesGuard)
export class TreeController {
  constructor(private readonly treeService: TreeService) {}

  @Post('/sync-data/:groupId')
  @UseGuards(AtGuard)
  @Roles('MEMBER')
  @ApiOperation({ summary: 'Sync family data' })
  @ApiParam({ name: 'groupId', description: 'Group family ID' })
  @ApiResponse({
    status: 200,
    description: 'Family data synced successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async syncFamilyData(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Body() data: TreeDto,
  ): Promise<ApiDataResponse<ITreeSyncData>> {
    const syncFamily = await this.treeService.syncTreeData(
      userId,
      groupId,
      data,
    );
    return ResponseFactory.success({
      data: syncFamily,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Get(':groupId')
  @Roles('MEMBER')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Get family data' })
  @ApiParam({ name: 'groupId', description: 'Group family ID' })
  @ApiResponse({
    status: 200,
    description: 'Family data retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getFamilyData(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
  ): Promise<ApiDataResponse<ITreeDetailData>> {
    const familyData = await this.treeService.getTreeData(userId, groupId);
    return ResponseFactory.success({
      data: familyData,
      message: ValidMessageResponse.GETTED,
    });
  }

  @Put(':groupId')
  @Roles('MEMBER')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Get family data' })
  @ApiParam({ name: 'groupId', description: 'Group family ID' })
  @ApiResponse({
    status: 200,
    description: 'Family data retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateFamilyInfo(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Body() data: ITreeDto,
  ): Promise<ApiDataResponse<ITreeInfo>> {
    const familyData = await this.treeService.updateTreeInfo(
      userId,
      groupId,
      data,
    );
    return ResponseFactory.success({
      data: familyData,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Delete(':groupId/:familyId')
  @Roles('MEMBER')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Delete family data' })
  @ApiParam({ name: 'groupId', description: 'Group family ID' })
  @ApiParam({ name: 'familyId', description: 'Family ID' })
  @ApiResponse({
    status: 200,
    description: 'Family data retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteFamilyData(
    @GetCurrentUserId() userId: string,
    @Param('groupId') groupId: string,
    @Param('familyId') familyId: string,
  ): Promise<ApiDataResponse<{ id: string }>> {
    const familyData = await this.treeService.deleteTreeData(
      userId,
      groupId,
      familyId,
    );
    return ResponseFactory.success({
      data: familyData,
      message: ValidMessageResponse.DELETED,
    });
  }
}
