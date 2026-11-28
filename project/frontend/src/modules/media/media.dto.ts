export interface IAlbumDto {
  id: string;
  groupId: string;
  // BE schema uses `title`; keep `name` for FE/contract compat and add `title` alias.
  name: string;
  title?: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  mediaIds?: string[];
  media?: IMediaDto[];
  videos?: IVideoDto[];
}

export interface IMediaDto {
  id: string;
  groupId?: string;
  albumId?: string;
  // FE historically uses `url`; BE schema uses `imageUrl`.
  url: string;
  imageUrl?: string;
  hidden?: boolean;
  ownerId?: string;
  deletedBy?: string;
  deletedAt?: string;
  pinnedMemberId?: string | null;
  deleterName?: string | null;
  // BE schema fields
  takenAt?: string;
  locationName?: string | null;
  description?: string | null;
  nodes?: { id: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IVideoDto {
  id: string;
  albumId: string;
  // FE-friendly alias; BE schema uses `videoUrl`.
  url?: string;
  videoUrl: string;
  takenAt: string;
  locationName?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface ICreateAlbumDto {
  groupId: string;
  name?: string;
  title?: string;
  description?: string;
}

export interface IUploadMediaDto {
  groupId?: string;
  albumId: string;
  userId?: string;
  type?: "IMAGE" | "VIDEO";
  url?: string;
  imageUrl?: string;
  takenAt?: string;
  locationName?: string;
  description?: string;
}

export interface IAssignMediaDto {
  memberId: string;
}

