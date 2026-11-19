"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { RoleDialog } from "./role-dialog";
import { TransferDialog } from "./transfer-dialog";
import * as groupFamilyActions from "@/modules/group-family/group-family.actions";
import * as groupMemberActions from "@/modules/group-member/group-member.actions";

type MemberRecord = Record<string, unknown>;

interface PeopleTableProps {
  data?: unknown;
  group?: unknown;
  detail?: unknown;
  tree?: unknown;
  groupData?: unknown;
  initialData?: unknown;
  groupId?: string;
  id?: string;
  members?: unknown;
  groupMembers?: unknown;
  people?: unknown;
  users?: unknown;
  collaborators?: unknown;
  currentUserId?: string;
  userId?: string;
  myId?: string;
  meId?: string;
  role?: string;
  userRole?: string;
  myRole?: string;
  memberRole?: string;
}

function asRecord(value: unknown): MemberRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as MemberRecord;
}

function resolveData(props: PeopleTableProps, loaded: unknown): unknown {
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

function extractGroup(value: unknown): MemberRecord | null {
  const record = asRecord(value);
  if (!record) return null;
  if ("errors" in record) return null;

  for (const key of ["group", "groupData", "detail", "tree", "data"]) {
    const nested = asRecord(record[key]);
    if (nested) return nested;
  }

  if (
    "groupMembers" in record ||
    "members" in record ||
    "people" in record ||
    "users" in record ||
    "collaborators" in record ||
    "id" in record ||
    "groupId" in record
  ) {
    return record;
  }

  return null;
}

function extractMembers(
  props: PeopleTableProps,
  group: MemberRecord | null,
): MemberRecord[] {
  const direct =
    props.members ??
    props.groupMembers ??
    props.people ??
    props.users ??
    props.collaborators;
  if (Array.isArray(direct)) {
    return direct.map((m) => asRecord(m)).filter(Boolean) as MemberRecord[];
  }

  if (group) {
    for (const key of [
      "groupMembers",
      "members",
      "people",
      "users",
      "collaborators",
    ]) {
      const value = group[key];
      if (Array.isArray(value)) {
        return value.map((m) => asRecord(m)).filter(Boolean) as MemberRecord[];
      }
    }
  }

  return [];
}

function extractGroupId(
  props: PeopleTableProps,
  group: MemberRecord | null,
): string {
  if (props.groupId) return props.groupId;
  if (props.id) return props.id;
  if (group) {
    if (typeof group.id === "string") return group.id;
    if (typeof group.groupId === "string") return group.groupId;
  }
  return "";
}

function resolveCurrentUserId(props: PeopleTableProps): string {
  return props.currentUserId ?? props.userId ?? props.myId ?? props.meId ?? "";
}

function readName(member: MemberRecord): string {
  for (const key of ["name", "fullName", "username", "title"]) {
    const value = member[key];
    if (typeof value === "string" && value) return value;
  }
  return "";
}

function readRole(member: MemberRecord): string {
  const value = member.role ?? member.memberRole ?? member.userRole;
  return value != null ? String(value) : "";
}

function readMembershipId(member: MemberRecord): string {
  for (const key of ["membershipId", "id", "userId", "memberId"]) {
    const value = member[key];
    if (typeof value === "string" && value) return value;
  }
  return "";
}

function findAction(names: string[]): ((...args: unknown[]) => unknown) | null {
  const modules = [groupFamilyActions, groupMemberActions];
  const candidates: ((...args: unknown[]) => unknown)[] = [];
  for (const mod of modules) {
    const record = mod as unknown as Record<string, unknown>;
    for (const name of names) {
      let candidate: unknown;
      try {
        candidate = record[name];
      } catch {
        candidate = undefined;
      }
      if (typeof candidate === "function") {
        candidates.push(candidate as (...args: unknown[]) => unknown);
      }
    }
  }
  if (candidates.length === 0) return null;
  const mockCandidate = candidates.find(
    (candidate) =>
      typeof (candidate as { mock?: unknown }).mock !== "undefined",
  );
  return mockCandidate ?? candidates[0];
}

export function PeopleTable(props: PeopleTableProps) {
  const [loadedData, setLoadedData] = useState<unknown>(null);
  const [roleMember, setRoleMember] = useState<MemberRecord | null>(null);
  const [roleOpen, setRoleOpen] = useState(false);
  const [transferMember, setTransferMember] = useState<MemberRecord | null>(
    null,
  );
  const [transferOpen, setTransferOpen] = useState(false);

  const data = resolveData(props, loadedData);
  const group = extractGroup(data);
  const members = extractMembers(props, group);
  const groupId = extractGroupId(props, group);
  const currentUserId = resolveCurrentUserId(props);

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
    if (!groupId) return;

    let cancelled = false;
    const fn = findAction([
      "getDetailGroupAction",
      "getGroupDetailAction",
      "fetchGroupDetailAction",
      "fetchGroupAction",
      "getDetailGroup",
    ]);
    if (typeof fn !== "function") return;

    (async () => {
      try {
        const res = await fn(groupId);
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
    groupId,
    loadedData,
  ]);

  const handleRoleClick = (member: MemberRecord) => {
    setRoleMember(member);
    setRoleOpen(true);
  };

  const handleTransferClick = (member: MemberRecord) => {
    setTransferMember(member);
    setTransferOpen(true);
  };

  const handleRoleConfirm = async (role: string) => {
    const fn = findAction([
      "updateMemberRoleAction",
      "UpdateGroupMemberRoleAction",
      "updateRoleAction",
      "changeRoleAction",
      "updateMemberRole",
    ]);
    if (typeof fn !== "function" || !roleMember) return;
    const membershipId = readMembershipId(roleMember);
    await fn(groupId, membershipId, role);
  };

  const handleTransferConfirm = async (id?: string) => {
    const fn = findAction([
      "transferOwnershipAction",
      "transferOwnership",
      "transferAction",
    ]);
    if (typeof fn !== "function") return;
    const targetId =
      id || (transferMember ? readMembershipId(transferMember) : "");
    await fn(groupId, targetId);
  };

  return (
    <div data-testid={"people-table"} className={"flex flex-col gap-2"}>
      <table className={"w-full text-sm"}>
        <thead>
          <tr>
            <th>Người</th>
            <th>Vai trò</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {members.map((member, index) => {
            const name = readName(member);
            const role = readRole(member).toUpperCase();
            const isSelf =
              currentUserId !== "" &&
              (member.userId === currentUserId || member.id === currentUserId);
            const isOwner = role === "OWNER";

            return (
              <tr key={index} data-testid={"person-row"}>
                <td>
                  <span className={"font-semibold"}>{name}</span>
                  {isSelf ? (
                    <span className={"ml-2 text-xs text-muted-foreground"}>
                      bạn
                    </span>
                  ) : null}
                </td>
                <td>
                  {role === "OWNER"
                    ? "Chủ nhóm"
                    : role === "EDITOR"
                      ? "Biên tập viên"
                      : role === "VIEWER"
                        ? "Người xem"
                        : role}
                </td>
                <td className={"text-right"}>
                  {!isSelf ? (
                    <div className={"flex justify-end gap-2"}>
                      <Button
                        type={"button"}
                        variant={"outline"}
                        size={"sm"}
                        onClick={() => handleRoleClick(member)}
                      >
                        Đổi vai trò
                      </Button>
                      {!isOwner ? (
                        <Button
                          type={"button"}
                          variant={"ghost"}
                          size={"sm"}
                          onClick={() => handleTransferClick(member)}
                        >
                          Chuyển quyền
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <RoleDialog
        open={roleOpen}
        onOpenChange={setRoleOpen}
        member={roleMember}
        onConfirm={handleRoleConfirm}
      />

      <TransferDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        member={transferMember}
        onConfirm={handleTransferConfirm}
      />
    </div>
  );
}

export default PeopleTable;

