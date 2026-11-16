import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';

export class UploadBlogMediaDto {
  @ApiProperty({
    description: 'Type of blog media',
    example: 'IMAGE',
    required: true,
  })
  @IsString({ message: InvalidMessageResponse.FIELD_EMPTY })
  type: string;
}
