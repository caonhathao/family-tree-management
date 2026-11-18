import { MEDIA_TYPE } from '@prisma/client';

//DTO: Data requirements when adding new members
export interface IMediaItem {
  id: string;
  url: string;
  type: MEDIA_TYPE;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IBaseAlbumData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IAlbumDetail extends IBaseAlbumData {
  list: IMediaItem[] | null;
}
