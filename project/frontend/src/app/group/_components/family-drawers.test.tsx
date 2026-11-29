import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import familyReducer from "@/store/family/familySlice";
import userReducer from "@/store/user/userSlice";
import { FamilyInfoDrawer } from "./family-info-drawer";
import FamilySettingDrawer from "./family-setting-drawer";
import type { IResponseGroupFamilyDetailDto } from "@/modules/group-family/group-family.dto";
import { GENDERS } from "@/types/enums";

if (typeof window.matchMedia === "undefined") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

vi.mock("@/modules/group-family/group-family.actions", () => ({
  updateMemberRoleAction: vi.fn(),
  transferOwnershipAction: vi.fn(),
  destroyGroupAction: vi.fn(),
  createGroupFamilyAction: vi.fn(),
}));

import { updateMemberRoleAction } from "@/modules/group-family/group-family.actions";

function makeStore(profileId: string) {
  return configureStore({
    reducer: { family: familyReducer, user: userReducer },
    preloadedState: {
      user: {
        profile: {
          email: "u@example.com",
          id: profileId,
          userProfile: {
            avatar: "",
            biography: "",
            dateOfBirth: "",
            fullName: profileId === "u1" ? "Owner" : "Editor",
            gender: GENDERS.MALE,
          },
          groups: 0,
          invites: 0,
        },
      },
    },
  });
}

const groupData = {
  id: "g1",
  name: "Nhóm test",
  description: "",
  createdAt: "",
  updatedAt: "",
  groupMembers: [
    {
      membershipId: "mem_owner",
      userId: "u1",
      name: "Owner",
      role: "OWNER",
      pinnedMemberId: null,
    },
    {
      membershipId: "mem_editor",
      userId: "u2",
      name: "Editor",
      role: "EDITOR",
      pinnedMemberId: null,
    },
  ],
} as IResponseGroupFamilyDetailDto;

describe("family drawers", () => {
  it("OWNER sees role-change select and transfer affordance", async () => {
    const store = makeStore("u1");
    render(
      <Provider store={store}>
        <FamilyInfoDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(await screen.findByRole("combobox")).toBeInTheDocument();
    expect(screen.getByText("Chuyển quyền sở hữu")).toBeInTheDocument();
  });

  it("EDITOR does not see role-change select or transfer affordance", async () => {
    const store = makeStore("u2");
    render(
      <Provider store={store}>
        <FamilyInfoDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    await screen.findByText("Thành viên nhóm");
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByText("Chuyển quyền sở hữu")).toBeNull();
  });

  it("changing a role calls updateMemberRoleAction with correct membershipId", async () => {
    const store = makeStore("u1");
    render(
      <Provider store={store}>
        <FamilyInfoDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    const select = await screen.findByRole("combobox");
    fireEvent.change(select, { target: { value: "VIEWER" } });
    expect(updateMemberRoleAction).toHaveBeenCalledWith(
      "g1",
      "mem_editor",
      "VIEWER",
    );
  });

  it("does not render 'Rời khỏi nhóm'", async () => {
    const store = makeStore("u1");
    render(
      <Provider store={store}>
        <FamilyInfoDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    await screen.findByText("Thành viên nhóm");
    expect(screen.queryByText("Rời khỏi nhóm")).toBeNull();
  });

  it("FamilySettingDrawer OWNER sees transfer affordance", async () => {
    const store = makeStore("u1");
    render(
      <Provider store={store}>
        <FamilySettingDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(await screen.findByText("Chuyển quyền sở hữu")).toBeInTheDocument();
  });

  it("FamilySettingDrawer EDITOR does not see transfer affordance", async () => {
    const store = makeStore("u2");
    render(
      <Provider store={store}>
        <FamilySettingDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    await screen.findByText("Cài đặt nhóm");
    expect(screen.queryByText("Chuyển quyền sở hữu")).toBeNull();
  });

  it("FamilySettingDrawer does not render 'Rời khỏi nhóm'", async () => {
    const store = makeStore("u2");
    render(
      <Provider store={store}>
        <FamilySettingDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    await screen.findByText("Cài đặt nhóm");
    expect(screen.queryByText("Rời khỏi nhóm")).toBeNull();
  });

  it("renders flat-shaped group members names and roles", async () => {
    const store = makeStore("u1");
    render(
      <Provider store={store}>
        <FamilyInfoDrawer data={groupData} />
      </Provider>,
    );
    fireEvent.click(screen.getAllByRole("button")[0]);
    await screen.findByText("Thành viên nhóm");
    expect(screen.getByText("Owner")).toBeInTheDocument();
    expect(screen.getByText("Editor")).toBeInTheDocument();
    expect(screen.getByText("(Chủ sở hữu)")).toBeInTheDocument();
  });
});

