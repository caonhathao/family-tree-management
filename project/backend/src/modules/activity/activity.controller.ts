import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActivityService } from './activity.service';
import { ApiDataResponse } from 'src/common/constants/api';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { AtGuard } from '../auth/guards/auth.guard';
import { IActivityItem } from './types/activity.types';

@ApiTags('activity')
@ApiBearerAuth()
@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get(':id/:page/:limit')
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
    @Param('id') groupId: string,
    @Param('page') page: number,
    @Param('limit') limit: number,
  ): Promise<ApiDataResponse<IActivityItem[]>> {
    const res = await this.activityService.getAll(groupId, page, limit);
    return ResponseFactory.paginated({
      data: res.list,
      limit: res.limit,
      page: res.page,
      total: res.limit,
      message: ValidMessageResponse.GETTED,
    });
  }
}
