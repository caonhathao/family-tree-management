import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';

export class UploadMediaDto {
  @ApiProperty({ description: 'album id', example: '123456' })
  @IsUUID('all', { message: InvalidMessageResponse.ID_EMPTY })
  id: string = '';

  
}
