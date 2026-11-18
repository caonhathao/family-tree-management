import { MEDIA_TYPE } from '@prisma/client';

export interface INewAlbum {
  useId: string;
  name: string;
  desc: string;
}

export interface INewMedia {
  userId: string;
  type: MEDIA_TYPE;
  albumId: string | null;
}

enum DELETE_TYPE {
  ALBUM,
  MEDIA,
}
export interface IDeleteItemList {
  id: string[];
  type: DELETE_TYPE;
}
