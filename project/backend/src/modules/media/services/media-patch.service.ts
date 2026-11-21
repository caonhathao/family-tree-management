import { BadRequestException, Injectable } from '@nestjs/common';
import { VISIBLE } from '@prisma/client';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MediaPatchService {
  constructor(private prisma: PrismaService) {}
  async visible(mediaId: string, visibleMode: VISIBLE): Promise<boolean> {
    try {
      if (!mediaId) throw new BadRequestException(Exception.ID_MISSING);
      if (!visibleMode) throw new BadRequestException(Exception.BAD_REQUEST);
      const media = await this.prisma.media.update({
        where: { id: mediaId },
        data: {
          visible: visibleMode,
        },
        select: {
          id: true,
          visible: true,
        },
      });
      if (!media) throw new BadRequestException(Exception.NOT_EXIST);
      else return true;
    } catch (err) {
      console.log('media service failed: ', err);
      throw err;
    }
  }
}
