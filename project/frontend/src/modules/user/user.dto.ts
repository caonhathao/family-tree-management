import { AUTH_TYPE, GENDERS, PROVIDERS, USER_ROLE } from "@/types/enums";

export interface IUserInfoDto {
  fullName?: string;
  dateOfBirth?: string;
  biography?: string;
  memorableName?: string;
  address?: string;
  avatar?: string;
}

export interface IUserSecuityDto {
  email?: string;
  password?: string;
}

export interface IUserProfileDto {
  id?: string;
  userId?: string;
  fullName: string;
  memorableName?: string | null;
  avatar?: string | null;
  address?: string | null;
  dateOfBirth?: string | null;
  biography?: string | null;
  gender?: GENDERS;
  createdAt?: string;
  updatedAt?: string;
}

export interface IAccountDto {
  id: string;
  userId: string;
  password?: string | null;
  email?: string | null;
  createdAt?: string;
  updatedAt?: string;
  authProvider?: IAuthProviderDto | null;
}

export interface IAuthProviderDto {
  id: string;
  accountId: string;
  provider: PROVIDERS | string;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface IResponseUserDto {
  id: string;
  email: string;
  fullName?: string;
  avatar?: string | null;
  providers?: { id: string; provider: string }[];
  userProfile: IUserProfileDto;
  groups?: number;
  invites?: number;
  // BE-shaped extras
  emailVerified?: boolean;
  role?: USER_ROLE | string;
  accounts?: IAccountDto[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IResponseLinkProvidersDto {
  id: string;
  provider: PROVIDERS | string;
}

export interface IResponseAuthLog {
  id: string;
  userId?: string;
  accountId: string;
  ipAddress: string | null;
  userAgent: string | null;
  type: AUTH_TYPE | string;
  authBy: PROVIDERS | string;
  createdAt: Date | string;
}

export interface IUserList {
  id: string;
  email: string;
  userProfile?: {
    fullName: string;
    avatar?: string | null;
  } | null;
  createdAt: Date | string;
}

