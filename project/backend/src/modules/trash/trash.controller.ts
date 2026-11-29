import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TrashService } from './trash.service';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AtGuard } from '../auth/guards/auth.guard';
import { GetCurrentUser } from 'src/common/decorators/get-user.decorator';
import { ApiDataResponse } from 'src/common/constants/api';
import { ITrashList } from './types/trash-response.types';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';

@ApiTags('trash')
@ApiBearerAuth()
@Controller('trash')
export class TrashController {
  constructor(private readonly trashService: TrashService) {}

  @Get('')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'get deleted media list' })
  @ApiResponse({
    status: 201,
    description: 'Media uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getList(
    @GetCurrentUser() userId: string,
  ): Promise<ApiDataResponse<ITrashList>> {
    const res = await this.trashService.getList(userId);
    return ResponseFactory.success({
      data: res,
      message: ValidMessageResponse.GETTED,
    });
  }
}
