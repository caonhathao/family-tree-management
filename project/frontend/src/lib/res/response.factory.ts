import { ServiceError } from "./service-error";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { StatusCode, ApiResponse, HttpStatus } from "@/types/api.types";

interface SuccessOptions<T> {
  data?: T;
  message?: string;
  code?: StatusCode;
  meta?: ApiResponse<T>["meta"];
}

interface PaginatedOptions<T> {
  data?: T;
  page: number;
  limit: number;
  total: number;
  message?: string;
  code?: StatusCode;
}

interface CursorPaginatedOptions<T> {
  data?: T;
  nextCursor: string | null | undefined;
  message?: string;
  code?: StatusCode;
  meta?: Record<string, unknown>;
}

interface ErrorOptions {
  message?: string;
  code?: StatusCode;
  errors?: Record<string, string[] | undefined> | null | object;
}

export class ResponseFactory {
  static success<T = null>({
    data,
    message = "success",
    code = HttpStatus.OK,
    meta,
  }: SuccessOptions<T>): ApiResponse<T> {
    return {
      success: true,
      message,
      code,
      data,
      meta,
    };
  }

  static paginated<T = null>({
    data,
    page,
    limit,
    total,
    message = "success",
    code = HttpStatus.OK,
  }: PaginatedOptions<T>): ApiResponse<T> {
    const totalPages = Math.ceil(total / (limit || 1));

    return ResponseFactory.success({
      data,
      message,
      code,
      meta: {
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
    });
  }

  static cursorPaginated<T = null>({
    data,
    nextCursor,
    message = "success",
    code = HttpStatus.OK,
    meta = {},
  }: CursorPaginatedOptions<T>): ApiResponse<T> {
    return ResponseFactory.success({
      data,
      message,
      code,
      meta: {
        ...meta,
        cursor: {
          nextCursor: nextCursor || null,
          hasNextPage: !!nextCursor,
        },
      },
    });
  }

  static error({
    message = "error",
    code = HttpStatus.BAD_REQUEST,
    errors,
  }: ErrorOptions = {}): ApiResponse<never> {
    return {
      success: false,
      message,
      code,
      errors,
    };
  }

  static handleError(error: unknown): ApiResponse<never> {
    console.error("Operation failed:", error);

    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        code: error.statusCode,
        errors: error.errors,
        // Giữ lại `data` của envelope lỗi (vd. 409 `ONE_TREE_PER_ACCOUNT`
        // trả `existingGroupId` / `existingGroupName`) — nếu bỏ, frontend mất
        // thông tin cần để dựng màn conflict.
        data: error.data,
      } as ApiResponse<never>;
    }

    if (error instanceof ZodError) {
      const firstErrorMessage = error.issues[0]?.message || "Validation Error";
      return ResponseFactory.error({
        message: `Validation failed: ${firstErrorMessage}`,
        code: HttpStatus.UNPROCESSABLE_ENTITY,
      });
    }

    // Default to 500
    return ResponseFactory.error({
      message: "Internal Server Error",
      code: HttpStatus.INTERNAL_SERVER_ERROR,
    });
  }

  static toNextResponse<T>(response: ApiResponse<T>) {
    return NextResponse.json(response, { status: response.code });
  }
}

