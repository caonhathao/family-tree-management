import type { ITreeMember, ITreeRelationship } from "@/types/tree.types";
import { layoutTree } from "@/lib/family/derive";

// In-memory mock database for wireframe mock handlers.
// Seed entries are marked with `// mock-seed`.

export interface MockUser {
  id: string;
  email: string;
  emailVerified?: boolean;
  role?: string;
  fullName: string;
  groupId: string | null;
  password?: string;
  avatar?: string | null;
  providers?: { id: string; provider: string }[];
  userProfile?: {
    id: string;
    userId: string;
    fullName: string;
    memorableName?: string | null;
    address?: string | null;
    dateOfBirth?: string | null;
    avatar?: string | null;
    biography?: string | null;
    gender?: string;
    createdAt?: string;
    updatedAt?: string;
  };
  accounts?: {
    id: string;
    userId: string;
    password?: string | null;
    email?: string | null;
    createdAt?: string;
    updatedAt?: string;
    authProvider?: {
      id: string;
      accountId: string;
      provider: string;
      createdAt?: string;
      updatedAt?: string | null;
    } | null;
  }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MockAuthLog {
  id: string;
  userId: string;
  accountId: string;
  ipAddress: string | null;
  userAgent: string | null;
  type: string;
  authBy: string;
  createdAt: string;
}

export interface MockInvite {
  id?: string;
  token: string;
  status: "valid" | "expired";
  groupName: string;
  inviterName: string;
  role: "VIEWER";
  expiresAt: string;
  groupId: string;
  senderId: string;
  targetId: string | null;
  createdAt?: string;
}

export interface MockGroup {
  id: string;
  name: string;
  ownerId: string;
  members: Record<string, "OWNER" | "EDITOR" | "VIEWER">;
}

export interface MockGroupMember {
  membershipId: string;
  userId: string;
  name: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  groupId: string;
  pinnedMemberId?: string | null;
  linkedMemberId?: string | null;
}

export interface MockAlbum {
  id: string;
  groupId: string;
  name: string;
  title?: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
  mediaIds: string[];
  videos?: string[];
}

export interface MockVideo {
  id: string;
  albumId: string;
  videoUrl: string;
  url?: string;
  takenAt: string;
  locationName?: string | null;
  description?: string | null;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface MockMedia {
  id: string;
  groupId: string;
  albumId?: string;
  url: string;
  imageUrl?: string;
  hidden: boolean;
  ownerId: string;
  deletedBy?: string;
  deletedAt?: string;
  pinnedMemberId?: string | null;
  takenAt?: string;
  locationName?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface MockActivity {
  id: string;
  groupId: string;
  actorId: string;
  actorName: string;
  action: string;
  actionType?: string;
  // BE schema uses `target`; keep `targetType` as compat alias.
  target?: string;
  targetType?: string;
  targetId: string;
  targetLabel: string;
  content?: string;
  createdAt: string;
  cursor: string;
}

export interface MockEventInstance {
  id: string;
  eventId: string;
  startTime: string;
  endTime: string;
  status: "SCHEDULED" | "ONGOING" | "COMPLETED" | "CANCELLED" | "SKIPPED";
  createdAt?: string;
  updatedAt?: string;
}

export interface MockEventRecurrence {
  id: string;
  eventId: string;
  freq: "DAILY" | "WEEKLY" | "MONTHLY";
  interval: number;
  endsAt: string | null;
  count: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface MockEvent {
  id: string;
  groupId: string;
  title: string;
  description: string | null;
  location: string | null;
  startAt: string;
  endAt: string | null;
  allDay: boolean;
  familyMemberId: string | null;
  createdBy: string;
  createdAt: string;
  // Frontend/backend DTO aligned fields.
  type: "DEATH_ANNIVERSARY" | "BIRTHDAY" | "WEDDING" | "OTHER";
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  createBy: string;
  updatedAt: string;
  recurrence: MockEventRecurrence | null;
  instances: MockEventInstance[];
  group?: { id: string; name: string };
}

export interface MockFamilyTree {
  members: ITreeMember[];
  relationships: ITreeRelationship[];
  positions: Record<string, { x: number; y: number }>;
  generation: number;
}

export const mockDb: {
  users: MockUser[];
  authLogs: MockAuthLog[];
  invites: MockInvite[];
  groups: MockGroup[];
  groupMembers: MockGroupMember[];
  resetTokens: string[];
  families: Record<string, MockFamilyTree>;
  albums: MockAlbum[];
  media: MockMedia[];
  videos: MockVideo[];
  activities: MockActivity[];
  events: MockEvent[];
} = {
  users: [],
  authLogs: [],
  invites: [],
  groups: [],
  groupMembers: [],
  resetTokens: [],
  families: {},
  albums: [],
  media: [],
  videos: [],
  activities: [],
  events: [],
};

const counters: Record<string, number> = {};

export function nextId(prefix: string): string {
  counters[prefix] = (counters[prefix] ?? 0) + 1;
  return `${prefix}_${counters[prefix]}`;
}

export function resetMockDb(): void {
  // reset counters
  for (const key of Object.keys(counters)) delete counters[key];

  mockDb.users = [
    // mock-seed
    {
      id: "u1",
      email: "owner_demo@example.com",
      fullName: "Nguyễn Thanh Hà",
      groupId: "grp_demo",
      password: "DemoPass!123",
      avatar: "https://mock.avatar/u1.png",
      providers: [
        { id: "acc_u1", provider: "USER" },
        { id: "g_u1", provider: "GOOGLE" },
      ],
      userProfile: {
        id: "up_u1",
        userId: "u1",
        fullName: "Nguyễn Thanh Hà",
        memorableName: "",
        address: "",
        dateOfBirth: null,
        avatar: "https://mock.avatar/u1.png",
        biography: "",
        gender: "UNKNOWN",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      accounts: [
        {
          id: "acc_u1",
          userId: "u1",
          password: "DemoPass!123",
          email: "owner_demo@example.com",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "acc_u1",
            accountId: "acc_u1",
            provider: "USER",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
        {
          id: "g_u1",
          userId: "u1",
          password: null,
          email: "owner_demo@example.com",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "g_u1",
            accountId: "g_u1",
            provider: "GOOGLE",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
      ],
      emailVerified: true,
      role: "USER",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    // mock-seed
    {
      id: "owner_demo",
      email: "owner@family.local",
      fullName: "Nguyễn Thanh Hà",
      groupId: "grp_demo",
      password: "DemoPass!123",
      avatar: "https://mock.avatar/owner_demo.png",
      providers: [
        { id: "acc_owner_demo", provider: "USER" },
        { id: "g_owner_demo", provider: "GOOGLE" },
      ],
      userProfile: {
        id: "up_owner_demo",
        userId: "owner_demo",
        fullName: "Nguyễn Thanh Hà",
        memorableName: "",
        address: "",
        dateOfBirth: null,
        avatar: "https://mock.avatar/owner_demo.png",
        biography: "",
        gender: "UNKNOWN",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      accounts: [
        {
          id: "acc_owner_demo",
          userId: "owner_demo",
          password: "DemoPass!123",
          email: "owner@family.local",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "acc_owner_demo",
            accountId: "acc_owner_demo",
            provider: "USER",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
        {
          id: "g_owner_demo",
          userId: "owner_demo",
          password: null,
          email: "owner@family.local",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "g_owner_demo",
            accountId: "g_owner_demo",
            provider: "GOOGLE",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
      ],
      emailVerified: true,
      role: "USER",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    // mock-seed
    {
      id: "u2",
      email: "demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
      password: "DemoPass!123",
      avatar: null,
      providers: [{ id: "acc_u2", provider: "USER" }],
      userProfile: {
        id: "up_u2",
        userId: "u2",
        fullName: "Người dùng demo",
        memorableName: "",
        address: "",
        dateOfBirth: null,
        avatar: null,
        biography: "",
        gender: "UNKNOWN",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      accounts: [
        {
          id: "acc_u2",
          userId: "u2",
          password: "DemoPass!123",
          email: "demo@family.local",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "acc_u2",
            accountId: "acc_u2",
            provider: "USER",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
      ],
      emailVerified: true,
      role: "USER",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    // mock-seed
    {
      id: "demo",
      email: "guest_demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
      password: "DemoPass!123",
      avatar: null,
      providers: [{ id: "acc_demo", provider: "USER" }],
      userProfile: {
        id: "up_demo",
        userId: "demo",
        fullName: "Người dùng demo",
        memorableName: "",
        address: "",
        dateOfBirth: null,
        avatar: null,
        biography: "",
        gender: "UNKNOWN",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      accounts: [
        {
          id: "acc_demo",
          userId: "demo",
          password: "DemoPass!123",
          email: "guest_demo@family.local",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
          authProvider: {
            id: "acc_demo",
            accountId: "acc_demo",
            provider: "USER",
            createdAt: "2025-01-01T00:00:00.000Z",
            updatedAt: null,
          },
        },
      ],
      emailVerified: true,
      role: "USER",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
  ];
  mockDb.groups = [
    // mock-seed
    {
      id: "grp_demo",
      name: "Nhà họ Nguyễn – Trần",
      ownerId: "owner_demo",
      members: { owner_demo: "OWNER", u1: "OWNER", demo: "VIEWER" },
    },
  ];
  mockDb.groupMembers = [
    // mock-seed
    {
      membershipId: "mem_owner_demo",
      userId: "owner_demo",
      name: "Nguyễn Thanh Hà",
      role: "OWNER",
      groupId: "grp_demo",
      pinnedMemberId: null,
      linkedMemberId: "m6",
    },
    // mock-seed
    {
      membershipId: "mem_u1",
      userId: "u1",
      name: "Nguyễn Thanh Hà",
      role: "OWNER",
      groupId: "grp_demo",
      pinnedMemberId: null,
      linkedMemberId: "m6",
    },
    // mock-seed
    {
      membershipId: "mem_demo",
      userId: "demo",
      name: "Người dùng demo",
      role: "VIEWER",
      groupId: "grp_demo",
      pinnedMemberId: null,
      linkedMemberId: "m7",
    },
  ];
  mockDb.invites = [
    // mock-seed
    {
      id: "inv_9c41f2",
      token: "inv_9c41f2",
      status: "valid",
      groupName: "Nhà họ Nguyễn – Trần",
      inviterName: "Nguyễn Thanh Hà",
      role: "VIEWER",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      groupId: "grp_demo",
      senderId: "owner_demo",
      targetId: null,
      createdAt: "2025-01-01T00:00:00.000Z",
    },
    // mock-seed
    {
      id: "inv_old",
      token: "inv_old",
      status: "expired",
      groupName: "Nhà họ Nguyễn – Trần",
      inviterName: "Nguyễn Thanh Hà",
      role: "VIEWER",
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      groupId: "grp_demo",
      senderId: "owner_demo",
      targetId: null,
      createdAt: "2025-01-01T00:00:00.000Z",
    },
  ];
  mockDb.resetTokens = ["rst_valid"]; // mock-seed

  mockDb.authLogs = [
    {
      id: "alog_1",
      userId: "u1",
      accountId: "acc_u1",
      ipAddress: "127.0.0.1",
      userAgent: "mock-agent",
      type: "LOGIN",
      authBy: "USER",
      createdAt: "2025-01-01T10:00:00.000Z",
    },
    {
      id: "alog_2",
      userId: "owner_demo",
      accountId: "acc_owner_demo",
      ipAddress: "127.0.0.1",
      userAgent: "mock-agent",
      type: "LOGIN",
      authBy: "GOOGLE",
      createdAt: "2025-01-02T10:00:00.000Z",
    },
  ];

  // mock-seed
  mockDb.albums = [
    {
      id: "alb_1",
      groupId: "grp_demo",
      name: "Họp mặt dòng họ 2025",
      title: "Họp mặt dòng họ 2025",
      description: "Ảnh họp mặt",
      createdBy: "u1",
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
      mediaIds: ["ph_1", "ph_2"],
      videos: [],
    },
    {
      id: "alb_2",
      groupId: "grp_demo",
      name: "Ảnh gia đình",
      title: "Ảnh gia đình",
      createdBy: "u2",
      createdAt: "2025-02-20T10:00:00.000Z",
      updatedAt: "2025-02-20T10:00:00.000Z",
      mediaIds: ["ph_3", "ph_4"],
      videos: [],
    },
  ];
  // mock-seed
  mockDb.media = [
    {
      id: "ph_1",
      groupId: "grp_demo",
      albumId: "alb_1",
      url: "https://media.mock/ph_1.png",
      imageUrl: "https://media.mock/ph_1.png",
      hidden: false,
      ownerId: "u1",
      pinnedMemberId: null,
      takenAt: "2025-01-15T10:00:00.000Z",
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
    },
    {
      id: "ph_2",
      groupId: "grp_demo",
      albumId: "alb_1",
      url: "https://media.mock/ph_2.png",
      imageUrl: "https://media.mock/ph_2.png",
      hidden: false,
      ownerId: "u1",
      pinnedMemberId: "m6",
      takenAt: "2025-01-15T10:00:00.000Z",
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
    },
    {
      id: "ph_3",
      groupId: "grp_demo",
      albumId: "alb_2",
      url: "https://media.mock/ph_3.png",
      imageUrl: "https://media.mock/ph_3.png",
      hidden: false,
      ownerId: "demo",
      pinnedMemberId: null,
      takenAt: "2025-02-20T10:00:00.000Z",
      createdAt: "2025-02-20T10:00:00.000Z",
      updatedAt: "2025-02-20T10:00:00.000Z",
    },
    {
      id: "ph_4",
      groupId: "grp_demo",
      albumId: "alb_2",
      url: "https://media.mock/ph_4.png",
      imageUrl: "https://media.mock/ph_4.png",
      hidden: true,
      ownerId: "u2",
      pinnedMemberId: null,
      takenAt: "2025-02-20T10:00:00.000Z",
      createdAt: "2025-02-20T10:00:00.000Z",
      updatedAt: "2025-02-20T10:00:00.000Z",
    },
  ];

  // Seed activity log for grp_demo (12 entries across actions/targets).
  mockDb.activities = [
    {
      id: "act_1",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "MEMBER_CREATED",
      targetType: "MEMBER",
      targetId: "m3",
      targetLabel: "Nguyen Van Cuong",
      createdAt: "2025-01-01T10:00:00.000Z",
      cursor: "2025-01-01T10:00:00.000Z|act_1",
    },
    {
      id: "act_2",
      groupId: "grp_demo",
      actorId: "u1",
      actorName: "Nguyen Thanh Ha",
      action: "MEMBER_UPDATED",
      targetType: "MEMBER",
      targetId: "m6",
      targetLabel: "Nguyen Thanh Ha",
      createdAt: "2025-01-02T10:00:00.000Z",
      cursor: "2025-01-02T10:00:00.000Z|act_2",
    },
    {
      id: "act_3",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "MEMBER_DELETED",
      targetType: "MEMBER",
      targetId: "m7",
      targetLabel: "Nguyen Van Tuan",
      createdAt: "2025-01-03T10:00:00.000Z",
      cursor: "2025-01-03T10:00:00.000Z|act_3",
    },
    {
      id: "act_4",
      groupId: "grp_demo",
      actorId: "u1",
      actorName: "Nguyen Thanh Ha",
      action: "RELATIONSHIP_CREATED",
      targetType: "RELATIONSHIP",
      targetId: "r7",
      targetLabel: "Nguyen Van Cuong -> Nguyen Thanh Ha",
      createdAt: "2025-01-04T10:00:00.000Z",
      cursor: "2025-01-04T10:00:00.000Z|act_4",
    },
    {
      id: "act_5",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "RELATIONSHIP_DELETED",
      targetType: "RELATIONSHIP",
      targetId: "r9",
      targetLabel: "Nguyen Van Cuong -> Nguyen Van Tuan",
      createdAt: "2025-01-05T10:00:00.000Z",
      cursor: "2025-01-05T10:00:00.000Z|act_5",
    },
    {
      id: "act_6",
      groupId: "grp_demo",
      actorId: "u1",
      actorName: "Nguyen Thanh Ha",
      action: "FAMILY_UPDATED",
      targetType: "FAMILY",
      targetId: "grp_demo",
      targetLabel: "Thong tin cay",
      createdAt: "2025-01-06T10:00:00.000Z",
      cursor: "2025-01-06T10:00:00.000Z|act_6",
    },
    {
      id: "act_7",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "FAMILY_LAYOUT_CHANGED",
      targetType: "FAMILY",
      targetId: "grp_demo",
      targetLabel: "Sap xep cay",
      createdAt: "2025-01-07T10:00:00.000Z",
      cursor: "2025-01-07T10:00:00.000Z|act_7",
    },
    {
      id: "act_8",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "OWNERSHIP_TRANSFERRED",
      targetType: "GROUP",
      targetId: "grp_demo",
      targetLabel: "Chuyen quyen so huu",
      createdAt: "2025-01-08T10:00:00.000Z",
      cursor: "2025-01-08T10:00:00.000Z|act_8",
    },
    {
      id: "act_9",
      groupId: "grp_demo",
      actorId: "owner_demo",
      actorName: "Nguyen Thanh Ha",
      action: "MEMBER_ROLE_CHANGED",
      targetType: "MEMBER",
      targetId: "demo",
      targetLabel: "Doi role VIEWER",
      createdAt: "2025-01-09T10:00:00.000Z",
      cursor: "2025-01-09T10:00:00.000Z|act_9",
    },
    {
      id: "act_10",
      groupId: "grp_demo",
      actorId: "demo",
      actorName: "Nguoi dung demo",
      action: "MEMBER_JOINED",
      targetType: "GROUP",
      targetId: "grp_demo",
      targetLabel: "Thanh vien moi",
      createdAt: "2025-01-10T10:00:00.000Z",
      cursor: "2025-01-10T10:00:00.000Z|act_10",
    },
    {
      id: "act_11",
      groupId: "grp_demo",
      actorId: "u1",
      actorName: "Nguyen Thanh Ha",
      action: "PHOTO_HIDDEN",
      targetType: "PHOTO",
      targetId: "ph_2",
      targetLabel: "Anh ph_2",
      createdAt: "2025-01-11T10:00:00.000Z",
      cursor: "2025-01-11T10:00:00.000Z|act_11",
    },
    {
      id: "act_12",
      groupId: "grp_demo",
      actorId: "u1",
      actorName: "Nguyen Thanh Ha",
      action: "PHOTO_UNHIDDEN",
      targetType: "PHOTO",
      targetId: "ph_2",
      targetLabel: "Mo anh ph_2",
      createdAt: "2025-01-12T10:00:00.000Z",
      cursor: "2025-01-12T10:00:00.000Z|act_12",
    },
  ];

  // Align MockActivity with BE ActivityLog schema (actionType, target, content).
  mockDb.activities = mockDb.activities.map((a: MockActivity) => {
    const action = String(a.action ?? "");
    const inferredActionType =
      action.endsWith("_DELETED") || action === "PHOTO_HIDDEN"
        ? "DELETE"
        : action.endsWith("_CREATED") ||
            action.endsWith("_JOINED") ||
            action.endsWith("_IMPORTED") ||
            action.endsWith("_RESTORED")
          ? "NEW"
          : "UPDATE";
    const target = a.target ?? a.targetType ?? "FAMILY";
    return {
      ...a,
      actionType: a.actionType ?? inferredActionType,
      target,
      targetType: a.targetType ?? target,
      content: a.content ?? a.targetLabel ?? action,
    };
  });

  // Seed events for grp_demo (5 events).
  mockDb.events = [
    {
      id: "evt_1",
      groupId: "grp_demo",
      title: "Giỗ tổ họ Nguyễn",
      description: "Lễ giỗ tổ thường niên",
      location: "Nhà thờ họ",
      startAt: "2026-11-20T09:00:00.000Z",
      endAt: "2026-11-20T11:00:00.000Z",
      allDay: false,
      familyMemberId: null,
      createdBy: "owner_demo",
      createdAt: "2026-11-01T08:00:00.000Z",
      type: "DEATH_ANNIVERSARY",
      startTime: "2026-11-20T09:00:00.000Z",
      endTime: "2026-11-20T11:00:00.000Z",
      isRecurring: false,
      createBy: "owner_demo",
      updatedAt: "2026-11-01T08:00:00.000Z",
      recurrence: null,
      instances: [
        {
          id: "inst_1",
          eventId: "evt_1",
          startTime: "2026-11-20T09:00:00.000Z",
          endTime: "2026-11-20T11:00:00.000Z",
          status: "SCHEDULED",
          createdAt: "2026-11-01T08:00:00.000Z",
          updatedAt: "2026-11-01T08:00:00.000Z",
        },
      ],
      group: { id: "grp_demo", name: "Nhà họ Nguyễn – Trần" },
    },
    {
      id: "evt_2",
      groupId: "grp_demo",
      title: "Sinh nhật Nguyễn Thanh Hà",
      description: null,
      location: null,
      startAt: "2026-11-22T18:00:00.000Z",
      endAt: "2026-11-22T20:00:00.000Z",
      allDay: false,
      familyMemberId: "m6",
      createdBy: "u1",
      createdAt: "2026-11-02T08:00:00.000Z",
      type: "BIRTHDAY",
      startTime: "2026-11-22T18:00:00.000Z",
      endTime: "2026-11-22T20:00:00.000Z",
      isRecurring: false,
      createBy: "u1",
      updatedAt: "2026-11-02T08:00:00.000Z",
      recurrence: null,
      instances: [
        {
          id: "inst_2",
          eventId: "evt_2",
          startTime: "2026-11-22T18:00:00.000Z",
          endTime: "2026-11-22T20:00:00.000Z",
          status: "SCHEDULED",
          createdAt: "2026-11-02T08:00:00.000Z",
          updatedAt: "2026-11-02T08:00:00.000Z",
        },
      ],
      group: { id: "grp_demo", name: "Nhà họ Nguyễn – Trần" },
    },
    {
      id: "evt_3",
      groupId: "grp_demo",
      title: "Họp mặt dòng họ",
      description: "Họp mặt quý IV",
      location: "Hội trường",
      startAt: "2026-11-25T08:00:00.000Z",
      endAt: "2026-11-25T12:00:00.000Z",
      allDay: false,
      familyMemberId: null,
      createdBy: "owner_demo",
      createdAt: "2026-11-03T08:00:00.000Z",
      type: "OTHER",
      startTime: "2026-11-25T08:00:00.000Z",
      endTime: "2026-11-25T12:00:00.000Z",
      isRecurring: false,
      createBy: "owner_demo",
      updatedAt: "2026-11-03T08:00:00.000Z",
      recurrence: null,
      instances: [
        {
          id: "inst_3",
          eventId: "evt_3",
          startTime: "2026-11-25T08:00:00.000Z",
          endTime: "2026-11-25T12:00:00.000Z",
          status: "SCHEDULED",
          createdAt: "2026-11-03T08:00:00.000Z",
          updatedAt: "2026-11-03T08:00:00.000Z",
        },
      ],
      group: { id: "grp_demo", name: "Nhà họ Nguyễn – Trần" },
    },
    {
      id: "evt_4",
      groupId: "grp_demo",
      title: "Kỷ niệm cưới",
      description: null,
      location: null,
      startAt: "2026-12-01T10:00:00.000Z",
      endAt: "2026-12-01T12:00:00.000Z",
      allDay: false,
      familyMemberId: null,
      createdBy: "u1",
      createdAt: "2026-11-04T08:00:00.000Z",
      type: "WEDDING",
      startTime: "2026-12-01T10:00:00.000Z",
      endTime: "2026-12-01T12:00:00.000Z",
      isRecurring: false,
      createBy: "u1",
      updatedAt: "2026-11-04T08:00:00.000Z",
      recurrence: null,
      instances: [
        {
          id: "inst_4",
          eventId: "evt_4",
          startTime: "2026-12-01T10:00:00.000Z",
          endTime: "2026-12-01T12:00:00.000Z",
          status: "SCHEDULED",
          createdAt: "2026-11-04T08:00:00.000Z",
          updatedAt: "2026-11-04T08:00:00.000Z",
        },
      ],
      group: { id: "grp_demo", name: "Nhà họ Nguyễn – Trần" },
    },
    {
      id: "evt_5",
      groupId: "grp_demo",
      title: "Tảo mộ",
      description: "Tảo mộ đầu năm",
      location: "Nghĩa trang",
      startAt: "2026-11-28T06:00:00.000Z",
      endAt: "2026-11-28T09:00:00.000Z",
      allDay: false,
      familyMemberId: null,
      createdBy: "owner_demo",
      createdAt: "2026-11-05T08:00:00.000Z",
      type: "OTHER",
      startTime: "2026-11-28T06:00:00.000Z",
      endTime: "2026-11-28T09:00:00.000Z",
      isRecurring: false,
      createBy: "owner_demo",
      updatedAt: "2026-11-05T08:00:00.000Z",
      recurrence: null,
      instances: [
        {
          id: "inst_5",
          eventId: "evt_5",
          startTime: "2026-11-28T06:00:00.000Z",
          endTime: "2026-11-28T09:00:00.000Z",
          status: "SCHEDULED",
          createdAt: "2026-11-05T08:00:00.000Z",
          updatedAt: "2026-11-05T08:00:00.000Z",
        },
      ],
      group: { id: "grp_demo", name: "Nhà họ Nguyễn – Trần" },
    },
  ];

  // Seed family tree for grp_demo (7 members, 2 generations).
  const familyMembers: ITreeMember[] = [
    {
      id: "m1",
      fullName: "Nguyễn Văn Minh",
      gender: "MALE",
      dateOfBirth: "1925-03-02",
      isAlive: false,
      status: "ACTIVE",
    },
    {
      id: "m2",
      fullName: "Trần Thị Hồng",
      gender: "FEMALE",
      dateOfBirth: "1930-07-19",
      isAlive: false,
      status: "ACTIVE",
    },
    {
      id: "m3",
      fullName: "Nguyễn Văn Cường",
      gender: "MALE",
      dateOfBirth: "1948-11-05",
      status: "ACTIVE",
    },
    {
      id: "m4",
      fullName: "Lê Thị Lan",
      gender: "FEMALE",
      dateOfBirth: "1952-01-30",
      status: "ACTIVE",
    },
    {
      id: "m5",
      fullName: "Trần Thị Mai",
      gender: "FEMALE",
      dateOfBirth: "1955-09-12",
      status: "ACTIVE",
    },
    {
      id: "m6",
      fullName: "Nguyễn Thanh Hà",
      gender: "FEMALE",
      dateOfBirth: "1975-06-21",
      status: "ACTIVE",
    },
    {
      id: "m7",
      fullName: "Nguyễn Văn Tuấn",
      gender: "MALE",
      dateOfBirth: "1972-02-14",
      status: "ACTIVE",
    },
  ];

  const familyRelationships: ITreeRelationship[] = [
    { id: "r1", fromId: "m1", toId: "m2", kind: "SPOUSE" },
    { id: "r2", fromId: "m3", toId: "m4", kind: "SPOUSE" },
    { id: "r3", fromId: "m1", toId: "m3", kind: "PARENT" },
    { id: "r4", fromId: "m2", toId: "m3", kind: "PARENT" },
    { id: "r5", fromId: "m1", toId: "m5", kind: "PARENT" },
    { id: "r6", fromId: "m2", toId: "m5", kind: "PARENT" },
    { id: "r7", fromId: "m3", toId: "m6", kind: "PARENT" },
    { id: "r8", fromId: "m4", toId: "m6", kind: "PARENT" },
    { id: "r9", fromId: "m3", toId: "m7", kind: "PARENT" },
    { id: "r10", fromId: "m4", toId: "m7", kind: "PARENT" },
  ];

  mockDb.families = {
    grp_demo: {
      members: familyMembers,
      relationships: familyRelationships,
      positions: layoutTree(familyMembers, familyRelationships),
      generation: 1,
    },
  };
}

// Initialize on module load
resetMockDb();

export function mockUserIdFromToken(
  token: string | null | undefined,
): string | null {
  if (!token) return null;
  let raw = token.trim();
  if (raw.toLowerCase().startsWith("bearer ")) raw = raw.slice(7).trim();
  if (!raw.startsWith("mock.")) return null;
  const id = raw.slice("mock.".length);
  if (!id) return null;
  return mockDb.users.some((u) => u.id === id) ? id : null;
}

