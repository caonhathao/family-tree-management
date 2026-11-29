import { AUTH_TYPE, GENDERS, PROVIDERS } from '@prisma/client';

export interface IUserProfileData {
  fullName: string;
  avatar?: string | null;
  dateOfBirth?: string | null;
  biography?: unknown;
  memorableName?: string | null;
  address?: string | null;
  gender?: GENDERS;
}

export interface IUserData {
  id: string;
  email?: string;
  userProfile: IUserProfileData;
  groups?: number;
  invites?: number;
}

export interface IUserListEntry {
  id: string;
  email: string;
  userProfile: {
    fullName: string;
    avatar?: string | null;
  } | null;
  createdAt: Date;
}

export interface IUserPagination {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  totalPages: number;
}

export interface IUserListData {
  data: IUserListEntry[];
  pagination: IUserPagination;
}

export interface IAuthProviderData {
  id?: string;
  provider?: PROVIDERS;
}

export interface IAuthLogData {
  id: string;
  accountId: string;
  authBy: PROVIDERS;
  type: AUTH_TYPE;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface IAuthLogListData {
  data: IAuthLogData[];
  pagination: IUserPagination;
}
