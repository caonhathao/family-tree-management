import { PROVIDERS, USER_ROLE } from '@prisma/client';
import { ApiDataResponse } from 'src/common/constants/api';

export interface IAuthUserProfile {
  fullName: string;
  avatar?: string | null;
}

export interface IAuthUser {
  id: string;
  role: USER_ROLE;
  userProfile: IAuthUserProfile;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
}

export interface IAuthResult {
  user: IAuthUser;
  tokens: IAuthTokens;
}

export type IAuthResponse = ApiDataResponse<IAuthResult>;

export interface IAuthActionData {
  success: boolean;
  message: string;
  alreadyLinked?: boolean;
}

export type IAuthActionResponse = ApiDataResponse<IAuthActionData>;

export interface IAuthStatusData {
  success: boolean;
}

export type IAuthStatusResponse = ApiDataResponse<IAuthStatusData>;

export interface IAuthLoginInfoAccount {
  id: string;
  email: string | null;
  provider?: PROVIDERS;
  createdAt: Date;
}

export interface IAuthLoginInfoData {
  accounts: IAuthLoginInfoAccount[];
}

export type IAuthLoginInfoResponse = ApiDataResponse<IAuthLoginInfoData>;

export interface IAuthResetPasswordData {
  success: boolean;
}

export interface IAuthForgotPasswordData {
  success: boolean;
  email: string;
}
