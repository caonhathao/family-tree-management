import { PROVIDERS, USER_ROLE } from "@/types/enums";

export interface IUserType {
  id: string;
  role: USER_ROLE;
  userProfile: {
    fullName: string;
    avatar: string | undefined;
  };
}

export interface IAuthResponseDto {
  user: IUserType;
  tokens: {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresIn: number;
    refreshTokenExpiresIn: number;
  };
}

export interface IRegisterDto {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  token?: string;
}

export interface IForgotPasswordDto {
  email: string;
}

export interface IResetPasswordDto {
  password: string;
  token?: string;
}

export interface ILoginBaseDto {
  email: string;
  password: string;
}

export interface INewBaseAuth {
  password: string;
  confirmPassword: string;
}

export interface IChangePasswordDto {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface IChangeEmailDto {
  newEmail: string;
  password: string;
}

export interface IUnlinkProviderDto {
  accountId: string;
}

export interface IGoogleLoginDto {
  token: string;
}

export interface IVerifyPasswordDto {
  password: string;
}

export interface IVerifyGoogleDto {
  token: string;
}

export interface IDeleteAccountDto {
  password?: string;
}

export interface IDeleteAccountResponseDto {
  success: boolean;
}

export interface ILoginInfoAccountDto {
  id: string;
  email: string | null;
  provider: PROVIDERS | null;
  createdAt: string;
}

export interface IResponseLoginInfoDto {
  accounts: ILoginInfoAccountDto[];
}

/**
 * Shape của `GET /api/auth/me` — dùng cho màn "một tài khoản một cây".
 *
 * `groupName` là field **cần backend audit**: backend hiện chưa chắc đã
 * trả tên nhóm trong `me`. Xem `docs/contracts/auth.md`.
 */
export interface IMeUserDto {
  id: string;
  fullName?: string;
  email?: string;
  hasGroup: boolean;
  groupId?: string | null;
  groupName?: string | null;
  groupRole?: "OWNER" | "EDITOR" | "VIEWER" | null;
}

export interface IMeDto {
  user: IMeUserDto;
}
