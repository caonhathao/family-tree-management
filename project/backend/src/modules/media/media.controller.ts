import {
  Body,
  Controller,
  HttpStatus,
  Param,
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
import { UploadMediaDto } from './dto/media.dto';
import { ApiDataResponse } from 'src/common/constants/api';
import { IMediaItem } from './types/media.type';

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
}
