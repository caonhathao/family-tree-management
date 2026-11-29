"use client";

import { useEffect, useState } from "react";

import * as groupFamilyActions from "@/modules/group-family/group-family.actions";

type GroupRecord = Record<string, unknown>;

interface GroupCardProps {
  data?: unknown;
  group?: unknown;
  detail?: unknown;
  tree?: unknown;
  groupData?: unknown;
  initialData?: unknown;
  groupId?: string;
  name?: string;
  treeName?: string;
  groupName?: string;
  role?: string;
  userRole?: string;
  myRole?: string;
  memberRole?: string;
  memberCount?: number;
  members?: unknown;
  currentUserId?: string;
  userId?: string;
}

function asRecord(value: unknown): GroupRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as GroupRecord;
}

function resolveData(props: GroupCardProps, loaded: unknown): unknown {
  return (
    props.data ??
    props.group ??
    props.detail ??
    props.tree ??
    props.groupData ??
    props.initialData ??
    loaded
  );
}

function extractGroup(value: unknown): GroupRecord | null {
  const record = asRecord(value);
  if (!record) return null;
  if ("errors" in record) return null;

  for (const key of ["group", "groupData", "detail", "tree", "data"]) {
    const nested = asRecord(record[key]);
    if (nested) return nested;
  }

  if (
    "name" in record ||
    "groupName" in record ||
    "treeName" in record ||
    "groupMembers" in record ||
    "members" in record ||
    "memberCount" in record
  ) {
    return record;
  }

  return null;
}

function toText(value: unknown): string {
  if (value == null) return "";
  return String(value);
}

function readRoleLabel(role: string): string {
  const upper = role.toUpperCase();
  if (upper === "OWNER") return "Chủ sở hữu";
  if (upper === "EDITOR") return "Biên tập";
  if (upper === "VIEWER") return "Người xem";
  return role;
}

export function GroupCard(props: GroupCardProps) {
  const [loadedData, setLoadedData] = useState<unknown>(null);

  const data = resolveData(props, loadedData);
  const group = extractGroup(data);

  const name =
    props.treeName ??
    props.groupName ??
    props.name ??
    toText(group?.name ?? group?.groupName ?? group?.treeName ?? group?.title);

  let role =
    props.role ?? props.userRole ?? props.myRole ?? props.memberRole ?? "";
  if (!role && group) {
    const uid = props.currentUserId ?? props.userId;
    const members = Array.isArray(group.groupMembers)
      ? group.groupMembers
      : null;
    if (members && uid) {
      const match = members
        .map((m) => asRecord(m))
        .find((m) => m?.userId === uid);
      if (match?.role != null) role = toText(match.role);
    }
    if (!role && uid && group.members && typeof group.members === "object") {
      const memberRole = (group.members as Record<string, unknown>)[uid];
      if (typeof memberRole === "string") role = memberRole;
    }
  }

  let memberCount = props.memberCount;
  if (memberCount == null && group) {
    if (Array.isArray(group.groupMembers)) {
      memberCount = group.groupMembers.length;
    } else if (Array.isArray(group.members)) {
      memberCount = group.members.length;
    } else if (
      group.members &&
      typeof group.members === "object" &&
      !Array.isArray(group.members)
    ) {
      memberCount = Object.keys(group.members as object).length;
    } else if (typeof group.memberCount === "number") {
      memberCount = group.memberCount;
    }
  }

  const resolvedMemberCount = memberCount ?? 0;
  const roleLabel = role ? readRoleLabel(role) : "Chưa xác định";
  const roleText = role ? `${role} (${roleLabel})` : roleLabel;

  useEffect(() => {
    const hasPropData =
      props.data ??
      props.group ??
      props.detail ??
      props.tree ??
      props.groupData ??
      props.initialData;
    if (hasPropData) return;
    if (loadedData) return;
    if (!props.groupId) return;

    let cancelled = false;
    (async () => {
      try {
        const actions = groupFamilyActions as unknown as Record<
          string,
          ((...args: unknown[]) => unknown) | undefined
        >;
        const fn = actions.getDetailGroupAction;
        if (typeof fn !== "function") return;
        const res = await fn(props.groupId);
        if (!cancelled) setLoadedData(res);
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    props.data,
    props.group,
    props.detail,
    props.tree,
    props.groupData,
    props.initialData,
    props.groupId,
    loadedData,
  ]);

  return (
    <div
      data-testid={"group-card"}
      className={"flex flex-col gap-3 rounded-lg border p-4"}
    >
      <div className={"flex items-center justify-between gap-3"}>
        <h3 className={"truncate text-base font-semibold"}>
          {name || "Nhóm gia đình"}
        </h3>
        <span
          data-testid={"group-role"}
          className={"rounded-full border px-2 py-0.5 text-xs font-medium"}
        >
          {roleText}
        </span>
      </div>
      <div className={"flex items-center gap-2 text-sm text-muted-foreground"}>
        <span>Thành viên:</span>
        <span data-testid={"group-member-count"}>{resolvedMemberCount}</span>
      </div>
    </div>
  );
}

export default GroupCard;

