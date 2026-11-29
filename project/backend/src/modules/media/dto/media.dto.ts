import { ApiProperty } from '@nestjs/swagger';
import { MEDIA_TYPE } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';

export class UploadMediaDto {
  @ApiProperty({ description: 'album id', example: '123456' })
  @IsUUID('all', { message: InvalidMessageResponse.ID_EMPTY })
  albumId: string = '';

  @ApiProperty({ description: 'user id', example: '123456' })
  @IsUUID('all', { message: InvalidMessageResponse.ID_EMPTY })
  userId: string = '';

  @ApiProperty({
    description: 'media type',
    type: String,
    enum: MEDIA_TYPE,
    example: MEDIA_TYPE.IMAGE,
  })
  @IsNotEmpty({ message: InvalidMessageResponse.FIELD_EMPTY })
  @IsEnum(MEDIA_TYPE, { message: InvalidMessageResponse.FIELD_EMPTY })
  type!: MEDIA_TYPE;

  @ApiProperty({
    description: 'time when image created',
  })
  @IsOptional()
  takenAt?: string;

  @ApiProperty({ description: 'image location', example: 'Dong Nai river' })
  @IsOptional()
  locationName?: string;

  @IsOptional()
  @ApiProperty({ description: 'image description', example: 'not things' })
  description?: string;
}

export class AssignMediaDto {
  @ApiProperty({ description: 'member id', example: '123456' })
  @IsUUID('all', { message: InvalidMessageResponse.ID_EMPTY })
  memberId: string = '';

  @ApiProperty({ description: 'media id', example: '123456' })
  @IsUUID('all', { message: InvalidMessageResponse.ID_EMPTY })
  mediaId: string = '';
}
