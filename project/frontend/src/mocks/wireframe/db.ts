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

export const mockDb: {
  users: MockUser[];
  invites: MockInvite[];
  groups: MockGroup[];
  resetTokens: string[];
} = {
  users: [],
  invites: [],
  groups: [],
  resetTokens: [],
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
    },
    // mock-seed
    {
      id: "owner_demo",
      email: "owner@family.local",
      fullName: "Nguyễn Thanh Hà",
      groupId: "grp_demo",
    },
    // mock-seed
    {
      id: "u2",
      email: "demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
    },
    // mock-seed
    {
      id: "demo",
      email: "guest_demo@family.local",
      fullName: "Người dùng demo",
      groupId: null,
    },
  ];
  mockDb.groups = [
    // mock-seed
    {
      id: "grp_demo",
      name: "Nhà họ Nguyễn – Trần",
      ownerId: "owner_demo",
      members: { owner_demo: "OWNER", u1: "OWNER" },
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
