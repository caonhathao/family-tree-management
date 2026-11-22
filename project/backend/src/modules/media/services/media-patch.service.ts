import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VISIBLE } from '@prisma/client';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { IMediaAssign } from '../types/media.type';
import { AssignMediaDto } from '../dto/media.dto';

@Injectable()
export class MediaPatchService {
  constructor(private prisma: PrismaService) {}

  // public/private or hide any media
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

  //assign any media (type image) to member
  async assign(userId: string, data: AssignMediaDto): Promise<IMediaAssign> {
    try {
      if (!userId || !data.memberId || !data.mediaId)
        throw new BadRequestException(Exception.ID_MISSING);

      const member = await this.prisma.member.update({
        where: {
          id: data.memberId,
          userId: userId,
        },
        data: {
          avatarId: data.mediaId,
        },
        select: {
          id: true,
          userId: true,
          groupId: true,
          avatarId: true,
          avatar: {
            select: {
              url: true,
            },
          },
        },
      });

      if (!member) throw new NotFoundException(Exception.NOT_EXIST);

      return member;
    } catch (err) {
      console.log('media service failed: ', err);
      throw err;
    }
  }
}
