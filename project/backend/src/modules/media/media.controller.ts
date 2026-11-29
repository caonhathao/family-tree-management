import {
  Body,
  Controller,
  Delete,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MediaService } from './media.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetCurrentUserId } from 'src/common/decorators/get-user-id.decorator';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { AtGuard } from '../auth/guards/auth.guard';
import { AssignMediaDto, UploadMediaDto } from './dto/media.dto';
import { ApiDataResponse } from 'src/common/constants/api';
import { IMediaAssign, IMediaItem } from './types/media.type';
import { VISIBLE } from '@prisma/client';

@ApiTags('media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Upload a media' })
  @ApiResponse({
    status: 201,
    description: 'Media uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadMedia(
    @GetCurrentUserId() userId: string,
    @Body() data: UploadMediaDto,
    file: Express.Multer.File,
  ): Promise<ApiDataResponse<IMediaItem>> {
    // console.log('userId:', userId);
    // console.log('data:', data);
    const media = await this.mediaService.uploadMedia(userId, data, file);
    return ResponseFactory.success({
      data: media,
      code: HttpStatus.CREATED,
      message: ValidMessageResponse.CREATED,
    });
  }

  @Post(':id/restore')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Restore a deleted media' })
  @ApiResponse({
    status: 201,
    description: 'Media retored successfully',
  })
  @ApiParam({ name: 'id', description: 'media id' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async restoreMedia(
    @Param(':id') mediaId: string,
  ): Promise<ApiDataResponse<boolean>> {
    const media = await this.mediaService.restoreMedia(mediaId);
    return ResponseFactory.success({
      code: HttpStatus.OK,
      data: media,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Patch(':id')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Change visible mode of media' })
  @ApiResponse({
    status: 201,
    description: 'Media changed visible mode successfully',
  })
  @ApiParam({ name: 'id', description: 'media id' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async visibleMedia(
    @Param('id') id: string,
    @Body('visibleMode') visibleMode: VISIBLE,
  ): Promise<ApiDataResponse<boolean>> {
    const result = await this.mediaService.visibleMedia(id, visibleMode);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Patch(':id/assign')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Assign any media (image) for member as a avatar' })
  @ApiResponse({
    status: 201,
    description: 'Media assigned successfully',
  })
  @ApiParam({ name: 'id', description: 'media id' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async assignMedia(
    @GetCurrentUserId() userId: string,
    @Body() data: AssignMediaDto,
  ): Promise<ApiDataResponse<IMediaAssign>> {
    const result = await this.mediaService.assignMedia(userId, data);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.UPDATED,
    });
  }

  @Delete(':id/:target')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Soft delete media' })
  @ApiResponse({
    status: 201,
    description: 'Media deleted successfully',
  })
  @ApiParam({ name: 'id', description: 'media id' })
  @ApiParam({ name: 'target id', description: 'member id' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async softDelete(
    @GetCurrentUserId() userId: string,
    @Param('target') targetId: string,
    @Param('id') mediaId: string,
  ): Promise<ApiDataResponse<IMediaItem>> {
    const result = await this.mediaService.softDelete(
      userId,
      targetId,
      mediaId,
    );
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.DELETED,
    });
  }

  @Delete(':id/:target/permanent')
  @UseGuards(AtGuard)
  @ApiOperation({ summary: 'Soft delete media' })
  @ApiResponse({
    status: 201,
    description: 'Media deleted successfully',
  })
  @ApiParam({ name: 'id', description: 'media id' })
  @ApiParam({ name: 'target id', description: 'member id' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async hardDelete(
    @GetCurrentUserId() userId: string,
    @Param('target') targetId: string,
    @Param('id') mediaId: string,
  ): Promise<ApiDataResponse<number>> {
    const result = await this.mediaService.hardDelete(
      userId,
      targetId,
      mediaId,
    );
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.DELETED,
    });
  }
}
