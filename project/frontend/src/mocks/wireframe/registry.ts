import type { HttpMethod } from "@/lib/api/http.client";
import type { ApiResponse } from "@/types/api.types";

export interface MockRequestCtx {
  method: HttpMethod;
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
  headers?: Record<string, string>;
}

export type MockHandler = (
  ctx: MockRequestCtx,
) => ApiResponse<unknown> | Promise<ApiResponse<unknown>>;

interface RegistryEntry {
  method: HttpMethod;
  pattern: string;
  handler: MockHandler;
}

const registry = new Map<string, RegistryEntry>();

function paramCount(pattern: string): number {
  return pattern.split("/").filter((seg) => seg.startsWith(":")).length;
}

function tryMatch(
  pattern: string,
  pathname: string,
): Record<string, string> | null {
  const patternSegments = pattern.split("/");
  const pathSegments = pathname.split("/");
  if (patternSegments.length !== pathSegments.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patternSegments.length; i += 1) {
    const pSeg = patternSegments[i];
    const uSeg = pathSegments[i];
    if (pSeg.startsWith(":")) {
      params[pSeg.slice(1)] = decodeURIComponent(uSeg);
    } else if (pSeg !== uSeg) {
      return null;
    }
  }
  return params;
}

export function registerMock(
  method: HttpMethod,
  pattern: string,
  handler: MockHandler,
): void {
  registry.set(`${method} ${pattern}`, { method, pattern, handler });
}

export function clearMocks(): void {
  registry.clear();
}

export async function matchMockRequest(
  method: HttpMethod,
  url: string,
  body: unknown,
  headers?: Record<string, string>,
): Promise<ApiResponse<unknown> | null> {
  const parsed = new URL(url, "http://mock.local");
  const pathname = parsed.pathname;

  const candidates: Array<{
    entry: RegistryEntry;
    params: Record<string, string>;
  }> = [];

  for (const entry of registry.values()) {
    if (entry.method !== method) continue;
    const params = tryMatch(entry.pattern, pathname);
    if (params) candidates.push({ entry, params });
  }

  if (candidates.length === 0) return null;

  candidates.sort(
    (a, b) => paramCount(a.entry.pattern) - paramCount(b.entry.pattern),
  );

  const { entry, params } = candidates[0];
  const ctx: MockRequestCtx = {
    method,
    path: pathname,
    params,
    query: parsed.searchParams,
    body,
    headers,
  };

  return entry.handler(ctx);
}

