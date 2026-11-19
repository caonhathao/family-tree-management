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

import { MediaPage } from "./medias-page";

describe("media page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders album grid", async () => {
    render(<MediaPage groupId={"grp_demo"} />);
    await waitFor(() => {
      expect(screen.getByText("Họp mặt dòng họ 2025")).toBeInTheDocument();
      expect(screen.getByText("Ảnh gia đình")).toBeInTheDocument();
    });
  });

  it("opens album dialog on click", async () => {
    render(<MediaPage groupId={"grp_demo"} />);
    await waitFor(() =>
      expect(screen.getByText("Họp mặt dòng họ 2025")).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByText("Họp mặt dòng họ 2025"));
    await waitFor(() => {
      expect(screen.getByText("Tải ảnh lên")).toBeInTheDocument();
    });
  });

  it("create album form adds album", async () => {
    render(<MediaPage groupId={"grp_demo"} />);
    await waitFor(() =>
      expect(screen.getByText("Họp mặt dòng họ 2025")).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Tạo album" }));
    const input = screen.getByLabelText("Tên album");
    fireEvent.change(input, { target: { value: "Album mới" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => {
      expect(screen.getByText("Album mới")).toBeInTheDocument();
    });
  });
});

