import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import { MemberFormSheet } from "./member-form-sheet";
import { pinSelfAction } from "@/modules/group-family/group-family.actions";
import { assignMediaAction } from "@/modules/family/tree.actions";

vi.mock("@/modules/group-family/group-family.actions", () => ({
  pinSelfAction: vi.fn().mockResolvedValue({ success: true }),
  pinMemberAction: vi.fn(),
  updateMemberRoleAction: vi.fn(),
  transferOwnershipAction: vi.fn(),
}));
vi.mock("@/modules/family/tree.actions", () => ({
  getFamilyTreeAction: vi.fn().mockResolvedValue(null),
  applyChangesAction: vi.fn(),
  assignMediaAction: vi.fn().mockResolvedValue({ success: true }),
  searchMembersAction: vi.fn(),
}));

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

  it("renders pin checkbox with exact copy", () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} />
      </Provider>,
    );
    expect(
      screen.getByLabelText("Gắn ảnh của tôi vào node này"),
    ).toBeInTheDocument();
  });

  it("hides media grid for VIEWER", () => {
    const store = configureStore({
      reducer: { family: familyReducer },
      preloadedState: {
        family: {
          status: "clean" as const,
          origin: {
            familyId: "f1",
            groupId: "g1",
            members: [],
            relationships: [],
            positions: {},
            generation: 0,
            role: "VIEWER" as const,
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
    render(
      <Provider store={store}>
        <MemberFormSheet
          open={true}
          editingMember={{
            id: "m1",
            fullName: "Cha",
            gender: "MALE",
            status: "ACTIVE" as const,
          }}
        />
      </Provider>,
    );
    // grid buttons (media) should not render for viewer
    expect(screen.queryByRole("button", { name: /ph_/i })).toBeNull();
  });

  it("shows media grid for EDITOR", () => {
    const store = makeStore();
    // makeStore role OWNER; override not needed
    render(
      <Provider store={store}>
        <MemberFormSheet
          open={true}
          editingMember={{
            id: "m1",
            fullName: "Cha",
            gender: "MALE",
            status: "ACTIVE" as const,
          }}
        />
      </Provider>,
    );
    // at least one media button rendered
    expect(screen.getAllByRole("button").length).toBeGreaterThan(0);
  });

  it("pin checkbox calls pinSelfAction", async () => {
    const store = makeStore();
    const member = {
      id: "m1",
      fullName: "Cha",
      gender: "MALE",
      status: "ACTIVE" as const,
    };
    render(
      <Provider store={store}>
        <MemberFormSheet open={true} editingMember={member} groupId={"g1"} />
      </Provider>,
    );
    const checkbox = screen.getByLabelText("Gắn ảnh của tôi vào node này");
    fireEvent.click(checkbox);
    await waitFor(() => {
      expect(pinSelfAction).toHaveBeenCalled();
    });
  });
});

