import type { ITreeMember, ITreeRelationship } from "@/types/tree.types";
import { layoutTree } from "@/lib/family/derive";

// In-memory mock database for wireframe mock handlers.
// Seed entries are marked with `// mock-seed`.

export interface MockUser {
  id: string;
  email: string;
  fullName: string;
  groupId: string | null;
  password?: string;
}

export interface MockInvite {
  token: string;
  status: "valid" | "expired";
  groupName: string;
  inviterName: string;
  role: "VIEWER";
  expiresAt: string;
  groupId: string;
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
  linkedMemberId?: string | null;
}

export interface MockAlbum {
  id: string;
  groupId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  photoIds: string[];
}

export interface MockPhoto {
  id: string;
  groupId: string;
  albumId?: string;
  url: string;
  hidden: boolean;
  ownerId: string;
  deletedBy?: string;
  deletedAt?: string;
  pinnedMemberId?: string | null;
}

export interface MockFamilyTree {
  members: ITreeMember[];
  relationships: ITreeRelationship[];
  positions: Record<string, { x: number; y: number }>;
  generation: number;
}

export const mockDb: {
  users: MockUser[];
  invites: MockInvite[];
  groups: MockGroup[];
  groupMembers: MockGroupMember[];
  resetTokens: string[];
  families: Record<string, MockFamilyTree>;
  albums: MockAlbum[];
  photos: MockPhoto[];
} = {
  users: [],
  invites: [],
  groups: [],
  groupMembers: [],
  resetTokens: [],
  families: {},
  albums: [],
  photos: [],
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
    },
    // mock-seed
    {
      id: "owner_demo",
      email: "owner@family.local",
      fullName: "Nguyễn Thanh Hà",
      groupId: "grp_demo",
      password: "DemoPass!123",
    },
    // mock-seed
    {
      id: "u2",
      email: "demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
      password: "DemoPass!123",
    },
    // mock-seed
    {
      id: "demo",
      email: "guest_demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
      password: "DemoPass!123",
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
      linkedMemberId: "m6",
    },
    // mock-seed
    {
      membershipId: "mem_u1",
      userId: "u1",
      name: "Nguyễn Thanh Hà",
      role: "OWNER",
      groupId: "grp_demo",
      linkedMemberId: "m6",
    },
    // mock-seed
    {
      membershipId: "mem_demo",
      userId: "demo",
      name: "Người dùng demo",
      role: "VIEWER",
      groupId: "grp_demo",
      linkedMemberId: "m7",
    },
  ];
  mockDb.invites = [
    // mock-seed
    {
      token: "inv_9c41f2",
      status: "valid",
      groupName: "Nhà họ Nguyễn – Trần",
      inviterName: "Nguyễn Thanh Hà",
      role: "VIEWER",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      groupId: "grp_demo",
    },
    // mock-seed
    {
      token: "inv_old",
      status: "expired",
      groupName: "Nhà họ Nguyễn – Trần",
      inviterName: "Nguyễn Thanh Hà",
      role: "VIEWER",
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      groupId: "grp_demo",
    },
  ];
  mockDb.resetTokens = ["rst_valid"]; // mock-seed

  // mock-seed
  mockDb.albums = [
    {
      id: "alb_1",
      groupId: "grp_demo",
      name: "Họp mặt dòng họ 2025",
      description: "Ảnh họp mặt",
      createdBy: "u1",
      createdAt: "2025-01-15T10:00:00.000Z",
      photoIds: ["ph_1", "ph_2"],
    },
    {
      id: "alb_2",
      groupId: "grp_demo",
      name: "Ảnh gia đình",
      createdBy: "u2",
      createdAt: "2025-02-20T10:00:00.000Z",
      photoIds: ["ph_3", "ph_4"],
    },
  ];
  // mock-seed
  mockDb.photos = [
    {
      id: "ph_1",
      groupId: "grp_demo",
      albumId: "alb_1",
      url: "https://photos.mock/ph_1.png",
      hidden: false,
      ownerId: "u1",
      pinnedMemberId: null,
    },
    {
      id: "ph_2",
      groupId: "grp_demo",
      albumId: "alb_1",
      url: "https://photos.mock/ph_2.png",
      hidden: false,
      ownerId: "u1",
      pinnedMemberId: "m6",
    },
    {
      id: "ph_3",
      groupId: "grp_demo",
      albumId: "alb_2",
      url: "https://photos.mock/ph_3.png",
      hidden: false,
      ownerId: "demo",
      pinnedMemberId: null,
    },
    {
      id: "ph_4",
      groupId: "grp_demo",
      albumId: "alb_2",
      url: "https://photos.mock/ph_4.png",
      hidden: true,
      ownerId: "u2",
      pinnedMemberId: null,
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
