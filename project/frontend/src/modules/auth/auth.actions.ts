"use server";

import { redirect } from "next/navigation";
import {
  IRegisterDto,
  IForgotPasswordDto,
  IResetPasswordDto,
  ILoginBaseDto,
  IAuthResponseDto,
  IGoogleLoginDto,
  INewBaseAuth,
  IChangePasswordDto,
  IChangeEmailDto,
  IUnlinkProviderDto,
  IVerifyPasswordDto,
  IVerifyGoogleDto,
  IResponseLoginInfoDto,
  IDeleteAccountDto,
  IDeleteAccountResponseDto,
  IMeDto,
  IMeFlatDto,
} from "./auth.dto";
import { cookies, headers } from "next/headers";
import { EnvConfig } from "@/lib/env/env-config.lib";

import { ISuccessResponse } from "@/types/base.types";
import { ResponseFactory } from "@/lib/res/response.factory";
import { ApiResponse } from "@/types/api.types";
import { apiRequest } from "@/lib/api/http.client";
import { apiClient } from "@/lib/api/api-client.lib";

const setAuthCookies = async (tokens: {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
}) => {
  const cookieStore = await cookies();
  cookieStore.set("access_token", tokens.accessToken, {
    httpOnly: true,
    secure: EnvConfig.nodeValue === "production",
    sameSite: "lax",
    path: "/",
    maxAge: tokens.accessTokenExpiresIn,
  });
  cookieStore.set("refresh_token", tokens.refreshToken, {
    httpOnly: true,
    secure: EnvConfig.nodeValue === "production",
    sameSite: "lax",
    path: "/",
    maxAge: tokens.refreshTokenExpiresIn,
  });
};

export interface IRegisterActionResult extends ISuccessResponse {
  /** Id của nhóm vừa được join (khi đăng ký bằng link mời hợp lệ). */
  groupId?: string;
}

export async function registerAction(
  data: IRegisterDto,
  token?: string,
): Promise<IRegisterActionResult | ApiResponse<never, unknown> | undefined> {
  try {
    let tokens:
      | {
          accessToken: string;
          refreshToken: string;
          accessTokenExpiresIn: number;
          refreshTokenExpiresIn: number;
        }
      | undefined;

    const inviteToken = token ?? data.token;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { token: _inviteToken, ...body } = data;

    const res = await apiRequest<
      IAuthResponseDto & { group?: { id?: string; name?: string } }
    >(apiClient.auth.register.url, {
      method: apiClient.auth.register.method,
      body,
      query: inviteToken ? { token: inviteToken } : undefined,
    });

    if (res && "data" in res && res.data != undefined) {
      tokens = res.data.tokens;

      if (tokens) {
        await setAuthCookies(tokens);
        return {
          success: true,
          message: "Register successfully",
          groupId: res.data.group?.id,
        } as IRegisterActionResult;
      }
    }
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

/**
 * Đọc user hiện tại qua `apiRequest` seam.
 *
 * Seam này phục vụ cả 2 chế độ:
 * - mock mode: `FEATURE_WIREFRAME_MOCKS=1` → `apiRequest` trả envelope mock
 *   (`GET /api/auth/me` trong `src/mocks/wireframe/auth.mock.ts`).
 * - real mode: gọi backend thật với Bearer token trong cookie `access_token`.
 *
 * Hàm trả `null` khi không đăng nhập (401) — không throw để page server
 * component tự render nhánh anonymous.
 *
 * **Hai shape được chấp nhận:**
 * - Mock: `{ user: { id, fullName, email, hasGroup, groupId, groupName, groupRole } }`.
 * - Real backend: `{ id, role }` — **phẳng, không có wrapper `user`**
 *   (`auth.controller.ts` → `getMe()`). Shape phẳng **không** cho biết user
 *   đã có cây hay chưa → `hasGroup` mặc định `false` → màn "Tạo cây gia phả"
 *   hiện (đúng hành vi base). Nếu user thật sự đã có cây, `POST /api/group-family`
 *   trả `409 ONE_TREE_PER_ACCOUNT` và `create-group.tsx` chuyển họ vào cây hiện có.
 */
export async function getCurrentUserAction(): Promise<IMeDto | null> {
  try {
    const res = await apiRequest<IMeDto | IMeFlatDto>(apiClient.auth.me.url, {
      method: apiClient.auth.me.method,
    });
    const data = res && "data" in res ? (res.data as unknown) : undefined;
    if (!data || typeof data !== "object") return null;

    // Shape mock: có wrapper `user`.
    const nested = (data as IMeDto).user;
    if (nested && nested.id) {
      return {
        user: {
          ...nested,
          hasGroup: nested.hasGroup ?? false,
          groupId: nested.groupId ?? null,
          groupName: nested.groupName ?? null,
          email: nested.email ?? null,
        },
      };
    }

    // Shape real backend: phẳng `{ id, role }`.
    const flat = data as IMeFlatDto;
    if (flat.id) {
      return {
        user: {
          id: flat.id,
          role: flat.role,
          fullName: flat.fullName,
          email: flat.email ?? null,
          hasGroup: flat.hasGroup ?? false,
          groupId: flat.groupId ?? null,
          groupName: flat.groupName ?? null,
          groupRole: flat.groupRole ?? null,
        },
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function forgotPasswordAction(data: IForgotPasswordDto) {
  try {
    const res = await apiRequest(apiClient.auth.forgotPassword.url, {
      method: apiClient.auth.forgotPassword.method,
      body: data,
    });
    return res;
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function resetPasswordAction(data: IResetPasswordDto) {
  try {
    const res = await apiRequest(apiClient.auth.resetPassword.url, {
      method: apiClient.auth.resetPassword.method,
      body: data,
    });

    const cookieStore = await cookies();
    cookieStore.delete("access_token");
    cookieStore.delete("refresh_token");

    return res;
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function loginBaseAction(data: ILoginBaseDto) {
  try {
    let tokens:
      | {
          accessToken: string;
          refreshToken: string;
          accessTokenExpiresIn: number;
          refreshTokenExpiresIn: number;
        }
      | undefined;

    const res = await apiRequest<IAuthResponseDto>(
      apiClient.auth.loginBase.url,
      {
        method: apiClient.auth.loginBase.method,
        body: data,
      },
    );

    if (res && "data" in res) {
      tokens = res.data?.tokens;

      if (tokens) {
        await setAuthCookies(tokens);
        return {
          success: true,
          message: "Login successfully",
        } as ISuccessResponse;
      }
    }
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function loginGoogleAction(
  token: IGoogleLoginDto,
  callback?: string,
) {
  let isSuccess = false;

  try {
    // const res: IAuthResponseDto | null | undefined =
    //   await AuthService.loginGoogle(token, {
    //     ipAddress,
    //     userAgent,
    //   });

    const res: ApiResponse<IAuthResponseDto, unknown> =
      await apiRequest<IAuthResponseDto>(apiClient.auth.loginGoogle.url, {
        method: apiClient.auth.loginGoogle.method,
        body: token,
      });
    if (res && "errors" in res) {
      throw new Error(res.message || "Login failed");
    } else if (res && "data" in res && res.data != undefined) {
      isSuccess = true;
      const cookieStore = await cookies();

      cookieStore.set("access_token", res.data.tokens.accessToken, {
        httpOnly: true,
        secure: EnvConfig.nodeValue === "production",
        sameSite: "lax",
        path: "/",
        maxAge: res.data.tokens.accessTokenExpiresIn,
      });
      cookieStore.set("refresh_token", res.data.tokens.refreshToken, {
        httpOnly: true,
        secure: EnvConfig.nodeValue === "production",
        sameSite: "lax",
        path: "/",
        maxAge: res.data.tokens.refreshTokenExpiresIn,
      });
    }
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
  if (isSuccess) {
    redirect(callback || "/");
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const headerList = await headers();

  // 1. Lấy userId từ Header (đã được Proxy/Middleware giải mã hoặc refresh hộ)
  const userId = headerList.get("X-User-Id");

  // 2. Lấy refreshToken để xóa chính xác session đó trong DB
  const refreshToken = cookieStore.get("refresh_token")?.value;

  try {
    if (userId && refreshToken) {
      // Gọi service để xóa session trong Database
      await apiRequest(apiClient.auth.logOut.url, {
        method: apiClient.auth.logOut.method,
        token: refreshToken,
      });
    }
  } catch (err: unknown) {
    console.error("error at logout action", err);
    return ResponseFactory.handleError(err);
  }

  // 3. Xóa sạch dấu vết ở trình duyệt cho dù DB có lỗi hay không
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
}

export async function refreshAction() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token")?.value;

    if (!refreshToken) throw new Error("No refresh token found");

    const res = await apiRequest<IAuthResponseDto>(apiClient.auth.refresh.url, {
      method: apiClient.auth.refresh.method,
      token: refreshToken,
    });
    if (res && "data" in res && res.data != undefined) {
      if (res.data.tokens) {
        const cookieOptions = {
          httpOnly: true,
          secure: EnvConfig.nodeValue === "production",
          sameSite: "lax" as const,
          path: "/",
        };

        cookieStore.set("access_token", res.data.tokens.accessToken, {
          ...cookieOptions,
          maxAge: res.data.tokens.accessTokenExpiresIn,
        });

        cookieStore.set("refresh_token", res.data.tokens.refreshToken, {
          ...cookieOptions,
          maxAge: res.data.tokens.refreshTokenExpiresIn,
        });

        return { success: true };
      }
    }
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function createNewBaseAuth(data: INewBaseAuth) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest(apiClient.auth.createBaseAuth.url, {
      method: apiClient.auth.createBaseAuth.method,
      body: data,
    });
    //console.log(res);
    return res;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function changePasswordAction(data: IChangePasswordDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token")?.value;
    const res = await apiRequest(apiClient.auth.changePassword.url, {
      method: apiClient.auth.changePassword.method,
      body: data,
      headers: refreshToken ? { "x-session-token": refreshToken } : {},
    });
    return res;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function changeEmailAction(data: IChangeEmailDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh_token")?.value;
    const res = await apiRequest(apiClient.auth.changeEmail.url, {
      method: apiClient.auth.changeEmail.method,
      body: data,
      headers: refreshToken ? { "x-session-token": refreshToken } : {},
    });
    return res;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function unlinkProviderAction(data: IUnlinkProviderDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest(apiClient.auth.unlinkProvider.url, {
      method: apiClient.auth.unlinkProvider.method,
      body: data,
    });
    return res;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function linkGoogleAction(token: IGoogleLoginDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest(apiClient.auth.linkGoogle.url, {
      method: apiClient.auth.linkGoogle.method,
      body: token,
    });
    return res;
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function verifyPasswordAction(data: IVerifyPasswordDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest<IResponseLoginInfoDto>(
      apiClient.auth.verifyPassword.url,
      {
        method: apiClient.auth.verifyPassword.method,
        body: data,
      },
    );

    if (res && "data" in res && res.data != undefined) {
      return res.data;
    }
    return ResponseFactory.error({
      message: "Xác thực thất bại",
      code: 401,
    });
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function verifyGoogleAction(data: IVerifyGoogleDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest<IResponseLoginInfoDto>(
      apiClient.auth.verifyGoogle.url,
      {
        method: apiClient.auth.verifyGoogle.method,
        body: data,
      },
    );

    if (res && "data" in res && res.data != undefined) {
      return res.data;
    }
    return ResponseFactory.error({
      message: "Xác thực thất bại",
      code: 401,
    });
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

export async function deleteAccountAction(data: IDeleteAccountDto) {
  try {
    const headerList = await headers();
    const currentUserId = headerList.get("X-User-Id");
    if (!currentUserId) {
      throw new Error("Unauthorized");
    }
    const res = await apiRequest<IDeleteAccountResponseDto>(
      apiClient.auth.deleteAccount.url,
      {
        method: apiClient.auth.deleteAccount.method,
        body: data,
      },
    );

    if (res && "data" in res && res.data != undefined) {
      const cookieStore = await cookies();
      cookieStore.delete("access_token");
      cookieStore.delete("refresh_token");
      return res.data;
    }
    return ResponseFactory.error({
      message: "Xóa tài khoản thất bại",
      code: 400,
    });
  } catch (err) {
    return ResponseFactory.handleError(err);
  }
}

