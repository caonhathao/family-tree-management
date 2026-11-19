import { describe, expect, it } from "vitest";

import { API_PREFIX, apiClient } from "./api-client.lib";

function collectUrls(value: unknown, urls: string[] = []): string[] {
  if (typeof value === "string") {
    urls.push(value);
    return urls;
  }
  if (typeof value === "function") {
    const result = (value as (...args: unknown[]) => unknown)();
    if (typeof result === "string") urls.push(result);
    return urls;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("url" in record) {
      const url = record.url;
      if (typeof url === "string") urls.push(url);
      else if (typeof url === "function") {
        const result = (url as (...args: unknown[]) => unknown)();
        if (typeof result === "string") urls.push(result);
      }
      return urls;
    }
    for (const v of Object.values(record)) collectUrls(v, urls);
  }
  return urls;
}

describe("apiClient", () => {
  it("exposes API_PREFIX as /api", () => {
    expect(API_PREFIX).toBe("/api");
  });

  it("builds auth.loginBase url", () => {
    expect(apiClient.auth.loginBase.url).toBe("/api/auth/login-base");
  });

  it("builds auth.forgotPassword url", () => {
    expect(apiClient.auth.forgotPassword.url).toBe("/api/auth/forgot-password");
  });

  it("sets groupFamily.createGroup method to POST", () => {
    expect(apiClient.groupFamily.createGroup.method).toBe("POST");
  });

  it("every url in the tree starts with /api", () => {
    const urls = collectUrls(apiClient);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url.startsWith("/api")).toBe(true);
    }
  });

  it("exposes account client entries", () => {
    expect(apiClient.user.updateUser).toBeDefined();
    expect(apiClient.user.getDetail).toBeDefined();
    expect(apiClient.user.changeEmail).toBeDefined();
    expect(apiClient.user.getAuthProviders).toBeDefined();
    expect(apiClient.user.deleteAccount).toBeDefined();
    expect(apiClient.invite.create).toBeDefined();
  });

  it("sets account entry methods", () => {
    expect(apiClient.user.changeEmail.method).toBe("POST");
    expect(apiClient.user.deleteAccount.method).toBe("DELETE");
    expect(apiClient.invite.create.method).toBe("POST");
  });
});

