import { AUTH_TYPE, PROVIDERS, USER_ROLE } from "@/types/enums";

export interface IUserType {
  id: string;
  role: USER_ROLE;
  userProfile: {
    fullName: string;
    avatar: string | null | undefined;
  };
}

export interface IAuthProviderDto {
  id: string;
  accountId: string;
  provider: PROVIDERS | string;
  createdAt?: string;
  updatedAt?: string | null;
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

export interface IAuthLogDto {
  id: string;
  userId?: string;
  accountId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  type: AUTH_TYPE | string;
  authBy: PROVIDERS | string;
  createdAt: string | Date;
}

export type IResponseAuthLog = IAuthLogDto;

export interface IAuthResponseDto {
  user: IUserType & {
    email?: string | null;
    emailVerified?: boolean;
    accounts?: IAccountDto[];
    createdAt?: string;
    updatedAt?: string;
  };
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
  provider: PROVIDERS | string | null;
  createdAt: string | Date;
}

export interface IResponseLoginInfoDto {
  accounts: ILoginInfoAccountDto[];
}

/**
 * Shape của `GET /api/auth/me` — dùng cho màn "một tài khoản một cây".
 *
 * Có **hai** shape được backend trả về:
 * 1. **Mock** (`src/mocks/wireframe/auth.mock.ts`): `{ user: { id, fullName,
 *    email, hasGroup, groupId, groupName, groupRole } }`.
 * 2. **Real backend** (`auth.controller.ts` → `getMe()`): `{ id, role }` —
 *    **phẳng, không có wrapper `user`**, và **không** có `hasGroup` /
 *    `groupId` / `groupName` / `email`.
 *
 * `groupName` / `hasGroup` / `groupId` là field **cần backend audit**: backend
 * thật hiện chưa trả chúng. Xem `docs/contracts/auth.md`.
 */
export interface IMeUserDto {
  id: string;
  fullName?: string;
  email?: string | null;
  hasGroup: boolean;
  groupId?: string | null;
  groupName?: string | null;
  groupRole?: "OWNER" | "EDITOR" | "VIEWER" | null;
  /** Role của user — chỉ có ở shape phẳng của real backend. */
  role?: string;
}

export interface IMeDto {
  user: IMeUserDto;
}

/** Shape phẳng của real backend: `data = { id, role }`. */
export interface IMeFlatDto {
  id: string;
  role?: string;
  user?: undefined;
  fullName?: string;
  email?: string | null;
  hasGroup?: boolean;
  groupId?: string | null;
  groupName?: string | null;
  groupRole?: "OWNER" | "EDITOR" | "VIEWER" | null;
}

