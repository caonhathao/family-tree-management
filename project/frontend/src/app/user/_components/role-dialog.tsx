"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RoleDialogProps {
  open?: boolean;
  openState?: boolean;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  setOpen?: (open: boolean) => void;
  setOpenState?: (open: boolean) => void;
  onClose?: () => void;
  member?: unknown;
  person?: unknown;
  user?: unknown;
  data?: unknown;
  groupId?: string;
  role?: string;
  memberRole?: string;
  currentRole?: string;
  selectedRole?: string;
  newRole?: string;
  defaultRole?: string;
  disabled?: boolean;
  isOwner?: boolean;
  onConfirm?: (role: string) => void | Promise<void>;
  onChange?: (role: string) => void;
  onRoleChange?: (role: string) => void;
  onSelect?: (role: string) => void;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function extractMember(props: RoleDialogProps): Record<string, unknown> | null {
  const candidates = [props.member, props.person, props.user, props.data];
  for (const candidate of candidates) {
    const record = asRecord(candidate);
    if (record) return record;
  }
  return null;
}

function readRole(
  props: RoleDialogProps,
  member: Record<string, unknown> | null,
): string {
  const fromProps =
    props.role ?? props.memberRole ?? props.currentRole ?? props.selectedRole;
  if (typeof fromProps === "string" && fromProps) return fromProps;
  if (member?.role != null) return String(member.role);
  return "";
}

function readName(member: Record<string, unknown> | null): string {
  if (!member) return "";
  for (const key of ["name", "fullName", "username", "title"]) {
    const value = member[key];
    if (typeof value === "string" && value) return value;
  }
  return "";
}

export function RoleDialog(props: RoleDialogProps) {
  const member = extractMember(props);
  const currentRole = readRole(props, member).toUpperCase();
  const isOwner = props.isOwner === true || currentRole === "OWNER";

  const initialSelected =
    (props.selectedRole ??
      props.newRole ??
      props.defaultRole ??
      (currentRole === "EDITOR" ? "VIEWER" : "EDITOR")) + "";
  const [selected, setSelected] = useState(initialSelected.toUpperCase());

  const controlledOpen =
    props.open !== undefined ||
    props.openState !== undefined ||
    props.isOpen !== undefined;
  const openValue = controlledOpen
    ? Boolean(props.open ?? props.openState ?? props.isOpen)
    : (props.defaultOpen ?? false);

  const [internalOpen, setInternalOpen] = useState(openValue);

  const open = controlledOpen ? openValue : internalOpen;

  const setOpen = (next: boolean) => {
    if (props.onOpenChange) props.onOpenChange(next);
    if (props.setOpen) props.setOpen(next);
    if (props.setOpenState) props.setOpenState(next);
    if (props.onClose && !next) props.onClose();
    if (!controlledOpen) setInternalOpen(next);
  };

  const handleSelect = (role: string) => {
    const upper = role.toUpperCase();
    setSelected(upper);
    if (props.onChange) props.onChange(upper);
    if (props.onRoleChange) props.onRoleChange(upper);
    if (props.onSelect) props.onSelect(upper);
  };

  const handleConfirm = async () => {
    if (props.onConfirm) await props.onConfirm(selected);
    setOpen(false);
  };

  const name = readName(member);
  const confirmDisabled = Boolean(props.disabled) || isOwner;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Đổi vai trò</DialogTitle>
          <DialogDescription>
            {name ? `${name} · ${currentRole}` : "Chọn vai trò mới"}
          </DialogDescription>
        </DialogHeader>
        <div className={"flex flex-col gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <label className={"flex items-center gap-2 text-sm"}>
              <input
                type={"radio"}
                name={"role"}
                value={"EDITOR"}
                checked={selected === "EDITOR"}
                onChange={() => handleSelect("EDITOR")}
              />
              Biên tập viên — sửa được toàn bộ cây
            </label>
            <label className={"flex items-center gap-2 text-sm"}>
              <input
                type={"radio"}
                name={"role"}
                value={"VIEWER"}
                checked={selected === "VIEWER"}
                onChange={() => handleSelect("VIEWER")}
              />
              Người xem — chỉ xem, kéo và phóng cây
            </label>
          </div>
          <p className={"text-sm text-muted-foreground"}>
            Không có lựa chọn Chủ nhóm ở đây. Chỉ chuyển quyền sở hữu mới đổi
            được chủ nhóm.
          </p>
          {isOwner ? (
            <div
              className={
                "rounded-md border border-amber-200 bg-amber-50 p-3 text-sm"
              }
            >
              Đây là Chủ nhóm. Không thể đổi vai trò của chủ nhóm bằng hộp thoại
              này — phải chuyển quyền sở hữu trước.
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button
            type={"button"}
            variant={"outline"}
            onClick={() => setOpen(false)}
          >
            Huỷ
          </Button>
          <Button
            type={"button"}
            onClick={handleConfirm}
            disabled={confirmDisabled}
            data-testid={"role-confirm"}
          >
            Đổi vai trò
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RoleDialog;

