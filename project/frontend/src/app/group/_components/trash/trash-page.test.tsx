import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import React from "react";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn((name: string) =>
      name === "access_token" ? { value: "mock.u1" } : undefined,
    ),
  })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

vi.mock("@/lib/env/env-config.lib", () => ({
  EnvConfig: { backendApiUrl: "http://localhost:3001", wireframeMocks: true },
}));

import { softDeleteMediaAction } from "@/modules/media/media.actions";
import { TrashPage } from "./trash-page";

describe("trash page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders trash list", async () => {
    await softDeleteMediaAction("ph_2");
    render(<TrashPage groupId={"grp_demo"} />);
    await waitFor(() => {
      expect(screen.getByText("ph_2")).toBeInTheDocument();
    });
  });

  it("restores own item", async () => {
    render(<TrashPage groupId={"grp_demo"} />);
    await waitFor(() => expect(screen.getByText("ph_2")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục" }));
    await waitFor(() => {
      expect(screen.queryByText("ph_2")).not.toBeInTheDocument();
    });
  });

  it("permanent deletes item", async () => {
    await softDeleteMediaAction("ph_3");
    render(<TrashPage groupId={"grp_demo"} />);
    await waitFor(() => expect(screen.getByText("ph_3")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Xoá vĩnh viễn" }));
    const dialog = await waitFor(() => screen.getByRole("alertdialog"));
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Xoá vĩnh viễn" }),
    );
    await waitFor(() => {
      expect(screen.queryByText("ph_3")).not.toBeInTheDocument();
    });
  });
});
