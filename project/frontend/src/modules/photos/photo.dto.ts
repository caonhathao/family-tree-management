export interface IAlbumDto {
  id: string;
  groupId: string;
  name: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  photoIds?: string[];
  photos?: IPhotoDto[];
}

export interface IPhotoDto {
  id: string;
  groupId: string;
  albumId?: string;
  url: string;
  hidden?: boolean;
  ownerId?: string;
  deletedBy?: string;
  deletedAt?: string;
  pinnedMemberId?: string | null;
  deleterName?: string | null;
}

export interface ICreateAlbumDto {
  groupId: string;
  name: string;
  description?: string;
}

export interface IUploadPhotoDto {
  groupId: string;
  albumId?: string;
  url?: string;
}

export interface IAssignPhotoDto {
  memberId: string;
}
