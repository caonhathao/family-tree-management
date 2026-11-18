import { ApiProperty } from '@nestjs/swagger';
import { MEDIA_TYPE } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  ArrayNotEmpty,
} from 'class-validator';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';

export class INewAlbumDto {
  @ApiProperty({
    description: 'album name',
    example: 'Johnson Family Group',
  })
  @IsString()
  @IsNotEmpty({ message: InvalidMessageResponse.NAME_EMPTY })
  @MinLength(6, { message: InvalidMessageResponse.NAME_MIN })
  @MaxLength(30, { message: InvalidMessageResponse.NAME_MAX })
  name: string = '';

  @ApiProperty({
    description: 'Album description',
    example: 'Album about my family',
    required: false,
  })
  @IsString()
  @IsOptional()
  desc?: string;

  @ApiProperty({
    description: 'album name',
    example: 'Johnson Family Group',
  })
  @ArrayNotEmpty({ message: InvalidMessageResponse.CONTENT_EMPTY })
  listItem: string[] = [];
}

export interface INewMediaDto {
  userId: string;
  type: MEDIA_TYPE;
  albumId: string | null;
}

export enum DELETE_TYPE {
  ALBUM,
  MEDIA,
}
export class IDeleteItemListDto {
  @ApiProperty({
    description: 'album name',
    example: 'Johnson Family Group',
  })
  @ArrayNotEmpty({ message: InvalidMessageResponse.CONTENT_EMPTY })
  id: string[] = [];

  @ApiProperty({ description: 'type of item' })
  @IsString()
  @IsNotEmpty({ message: InvalidMessageResponse.NAME_EMPTY })
  type: DELETE_TYPE = DELETE_TYPE.ALBUM;
}
