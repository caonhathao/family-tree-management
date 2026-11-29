import { StatusCode } from "@/types/api.types";

export class ServiceError extends Error {
  public statusCode: StatusCode;
  public errors?: Record<string, string[] | undefined> | null | object;
  /**
   * Payload `data` của envelope lỗi (vd. 409 `ONE_TREE_PER_ACCOUNT` trả
   * `data.existingGroupId` / `data.existingGroupName`).
   *
   * Không có field này thì thông tin quan trọng của response lỗi bị mất khi
   * đi qua `ResponseFactory.handleError`.
   */
  public data?: unknown;

  constructor(
    message: string,
    code: StatusCode = 400,
    errors?: Record<string, string[] | undefined> | null | object,
    data?: unknown,
  ) {
    super(message);
    this.statusCode = code;
    this.errors = errors;
    this.data = data;
    this.name = "ServiceError";

    // Maintain proper stack trace (only needed if targeting older JS environments, but good practice)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ServiceError);
    }
  }
}

