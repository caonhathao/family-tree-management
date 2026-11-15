import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import { MemberFormSheet } from "./member-form-sheet";

function makeStore() {
  return configureStore({
    reducer: { family: familyReducer },
    preloadedState: {
      family: {
        status: "clean" as const,
        origin: {
          familyId: "f1",
          groupId: "g1",
          members: [
            {
              id: "m1",
              fullName: "Cha",
              gender: "MALE",
              status: "ACTIVE" as const,
            },
          ],
          relationships: [],
          positions: {},
          generation: 0,
          role: "OWNER" as const,
          groupName: "Test",
        },
        dirty: {
          created: new Map(),
          updated: new Map(),
          deletedRelations: new Set<string>(),
          createdRelations: new Map(),
          layout: null,
        },
        conflict: null,
      },
    },
  });
}

describe("MemberFormSheet", () => {
  it("renders add form with required name field", () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} />
      </Provider>,
    );
    expect(screen.getByText("Thêm thành viên")).toBeInTheDocument();
    expect(screen.getByLabelText("Họ và tên*")).toBeInTheDocument();
  });

  it("shows validation error when name is empty", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} />
      </Provider>,
    );
    const submitBtn = screen.getByRole("button", { name: "Tạo" });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByText("Nhập họ tên")).toBeInTheDocument();
    });
  });

  it("shows tag button only when editing", () => {
    const store = makeStore();
    const member = {
      id: "m1",
      fullName: "Cha",
      gender: "MALE",
      status: "ACTIVE" as const,
    };
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} editingMember={member} />
      </Provider>,
    );
    expect(screen.getByText("Đánh dấu không rõ")).toBeInTheDocument();
  });

  it("shows untag button for UNKNOWN member", () => {
    const store = makeStore();
    const member = {
      id: "m1",
      fullName: "Cha",
      gender: "MALE",
      status: "UNKNOWN" as const,
    };
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} editingMember={member} />
      </Provider>,
    );
    expect(screen.getByText("Bỏ đánh dấu")).toBeInTheDocument();
  });
});
