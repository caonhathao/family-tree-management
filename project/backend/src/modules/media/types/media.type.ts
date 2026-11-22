import { MEDIA_TYPE } from '@prisma/client';

export interface IMediaItem {
  id: string;
  url: string;
  type: MEDIA_TYPE;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IMediaAssign {
  id: string;
  userId: string;
  groupId: string;
  avatarId: string;
  avatar: {
    url: string;
  };
}
