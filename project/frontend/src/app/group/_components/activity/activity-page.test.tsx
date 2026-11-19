import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import React from "react";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => undefined) })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

vi.mock("@/lib/env/env-config.lib", () => ({
  EnvConfig: { backendApiUrl: "http://localhost:3001", wireframeMocks: true },
}));

import { ActivityPage } from "./activity-page";

describe("activity page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders activity list", async () => {
    render(<ActivityPage groupId={"grp_demo"} />);
    await waitFor(() => {
      expect(screen.getAllByText("Nguyen Thanh Ha").length).toBeGreaterThan(0);
    });
    expect(screen.getAllByTestId("activity-item").length).toBeGreaterThan(0);
  });

  it("loads more on click", async () => {
    render(<ActivityPage groupId={"grp_demo"} />);
    await waitFor(() =>
      expect(screen.getAllByTestId("activity-item").length).toBeGreaterThan(0),
    );
    const btn = screen.getByTestId("load-more");
    fireEvent.click(btn);
    await waitFor(() => {
      expect(screen.getAllByTestId("activity-item").length).toBeGreaterThan(5);
    });
  });

  it("filters by action", async () => {
    render(<ActivityPage groupId={"grp_demo"} />);
    await waitFor(() =>
      expect(screen.getAllByTestId("activity-item").length).toBeGreaterThan(0),
    );
    fireEvent.change(screen.getByTestId("filter-action"), {
      target: { value: "PHOTO_HIDDEN" },
    });
    await waitFor(() => {
      expect(screen.getByText("Anh ph_2")).toBeInTheDocument();
    });
  });
});

