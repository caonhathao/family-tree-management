//DTO: Data requirements when adding new members

import { IMediaItem } from 'src/modules/media/types/media.type';

export interface IBaseAlbumData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IAlbumDetail extends IBaseAlbumData {
  list: IMediaItem[] | null;
}
