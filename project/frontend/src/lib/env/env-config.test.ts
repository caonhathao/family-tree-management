import { afterEach, beforeEach, describe, expect, it } from "vitest";

describe("getWireframeMockMode", () => {
  const original = process.env.FEATURE_WIREFRAME_MOCKS;

  beforeEach(() => {
    delete process.env.FEATURE_WIREFRAME_MOCKS;
  });

  afterEach(() => {
    if (original === undefined) {
      delete process.env.FEATURE_WIREFRAME_MOCKS;
    } else {
      process.env.FEATURE_WIREFRAME_MOCKS = original;
    }
  });

  it("is false when the flag is absent", async () => {
    const { getWireframeMockMode } = await import("./env-config.lib");
    expect(getWireframeMockMode()).toBe(false);
  });

  it("is false when the flag is '0'", async () => {
    process.env.FEATURE_WIREFRAME_MOCKS = "0";
    const { getWireframeMockMode } = await import("./env-config.lib");
    expect(getWireframeMockMode()).toBe(false);
  });

  it("is true when the flag is '1'", async () => {
    process.env.FEATURE_WIREFRAME_MOCKS = "1";
    const { getWireframeMockMode } = await import("./env-config.lib");
    expect(getWireframeMockMode()).toBe(true);
  });

  it("is read at call time, not frozen at module load", async () => {
    const { getWireframeMockMode } = await import("./env-config.lib");
    expect(getWireframeMockMode()).toBe(false);
    process.env.FEATURE_WIREFRAME_MOCKS = "1";
    expect(getWireframeMockMode()).toBe(true);
  });

  it("is re-exported as isWireframeMockMode from env-wireframe.server", async () => {
    process.env.FEATURE_WIREFRAME_MOCKS = "1";
    const { isWireframeMockMode } = await import("./env-wireframe.server");
    const { getWireframeMockMode } = await import("./env-config.lib");
    expect(isWireframeMockMode()).toBe(getWireframeMockMode());
    expect(isWireframeMockMode()).toBe(true);
  });
});

