import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AtGuard } from '../auth/guards/auth.guard';
import { AlbumService } from './albums.service';
import { ResponseFactory } from 'src/common/factories/response.factory';
import { ValidMessageResponse } from 'src/common/messages/messages.response';
import { GetCurrentUserId } from 'src/common/decorators/get-user-id.decorator';
import { IAlbumDetail, IBaseAlbumData } from './types/album-response.type';
import { IDeleteItemListDto, INewAlbumDto } from './dto/album.dto';
import { ApiDataResponse } from 'src/common/constants/api';

//Receive HTTP requests from the frontend.
@ApiTags('albums')
@ApiBearerAuth()
@UseGuards(AtGuard)
@Controller('albums')
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}

  @Get('')
  @ApiOperation({ summary: 'Get all user albums' })
  @ApiResponse({ status: 200, description: ' Album list successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllAlbums(
    @GetCurrentUserId() userId: string,
  ): Promise<ApiDataResponse<IBaseAlbumData[]>> {
    const result = await this.albumService.getAll(userId);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.GETTED,
    });
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'album id' })
  @ApiOperation({ summary: 'Get album detail' })
  @ApiResponse({ status: 200, description: ' Detail album successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAlbum(
    @GetCurrentUserId() userId: string,
    @Param('id') albumId: string,
  ): Promise<ApiDataResponse<IAlbumDetail>> {
    const result = await this.albumService.getOne(userId, albumId);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.GETTED,
    });
  }

  @Post('')
  @ApiOperation({ summary: 'Create new album' })
  @ApiResponse({ status: 200, description: ' Album created successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createNewAlbums(
    @GetCurrentUserId() userId: string,
    data: INewAlbumDto,
  ): Promise<ApiDataResponse<IBaseAlbumData[]>> {
    const result = await this.albumService.createAlbum(userId, data);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.CREATED,
    });
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'album id' })
  @ApiOperation({ summary: 'Create new album' })
  @ApiResponse({ status: 200, description: ' Album created successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteAlbum(
    @GetCurrentUserId() userId: string,
    data: IDeleteItemListDto,
  ): Promise<ApiDataResponse<number>> {
    const result = await this.albumService.deleteAlbum(userId, data);
    return ResponseFactory.success({
      data: result,
      message: ValidMessageResponse.CREATED,
    });
  }
}
