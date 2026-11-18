import { MEDIA_TYPE } from '@prisma/client';

export interface INewAlbumDto {
  name: string;
  desc: string | null;
  listItem: string[];
  groupId: string;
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
export interface IDeleteItemListDto {
  id: string[];
  type: DELETE_TYPE;
}
