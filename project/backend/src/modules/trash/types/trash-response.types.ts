export interface ITrashItem {
  id: string;
  url: string;
  createdAt: Date;
  deletedAt: Date | null;
}
export interface ITrashList {
  list: ITrashItem[];
}
