//DTO: Data requirements when adding new members
export interface IAlbumItem {
  id: string;
  url: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  deleteAt: Date | null;
}

export interface IBaseAlbumData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IAlbumDetail extends IBaseAlbumData {
  list: IAlbumItem[] | null;
}
