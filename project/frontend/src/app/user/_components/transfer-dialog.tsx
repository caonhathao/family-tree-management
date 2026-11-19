"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TransferDialogProps {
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
  memberId?: string;
  transferId?: string;
  targetId?: string;
  ack?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  acked?: boolean;
  onAckChange?: (checked: boolean) => void;
  onCheckedChange?: (checked: boolean) => void;
  onToggleAck?: (checked: boolean) => void;
  onConfirm?: (id?: string) => void | Promise<void>;
  onTransfer?: (id?: string) => void | Promise<void>;
  disabled?: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function extractMember(
  props: TransferDialogProps,
): Record<string, unknown> | null {
  const candidates = [props.member, props.person, props.user, props.data];
  for (const candidate of candidates) {
    const record = asRecord(candidate);
    if (record) return record;
  }
  return null;
}

function readName(member: Record<string, unknown> | null): string {
  if (!member) return "";
  for (const key of ["name", "fullName", "username", "title"]) {
    const value = member[key];
    if (typeof value === "string" && value) return value;
  }
  return "";
}

function readId(
  props: TransferDialogProps,
  member: Record<string, unknown> | null,
): string {
  if (props.memberId) return props.memberId;
  if (props.transferId) return props.transferId;
  if (props.targetId) return props.targetId;
  if (member) {
    for (const key of ["membershipId", "id", "userId", "memberId"]) {
      const value = member[key];
      if (typeof value === "string" && value) return value;
    }
  }
  return "";
}

export function TransferDialog(props: TransferDialogProps) {
  const member = extractMember(props);
  const name = readName(member);
  const targetId = readId(props, member);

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

  const controlledChecked =
    props.ack !== undefined ||
    props.checked !== undefined ||
    props.acked !== undefined;
  const [internalChecked, setInternalChecked] = useState(
    Boolean(props.defaultChecked ?? false),
  );
  const checked = controlledChecked
    ? Boolean(props.ack ?? props.checked ?? props.acked)
    : internalChecked;

  const handleCheckedChange = (value: boolean) => {
    if (!controlledChecked) setInternalChecked(value);
    if (props.onAckChange) props.onAckChange(value);
    if (props.onCheckedChange) props.onCheckedChange(value);
    if (props.onToggleAck) props.onToggleAck(value);
  };

  const handleConfirm = async () => {
    if (props.onConfirm) await props.onConfirm(targetId);
    if (props.onTransfer) await props.onTransfer(targetId);
    setOpen(false);
  };

  const confirmDisabled = Boolean(props.disabled) || !checked;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Chuyển quyền sở hữu</DialogTitle>
          <DialogDescription>
            {name ? `Chuyển cho ${name}` : "Chọn người nhận"}
          </DialogDescription>
        </DialogHeader>
        <div className={"flex flex-col gap-3"}>
          <ul className={"flex flex-col gap-2 pl-5 text-sm"}>
            <li>Người nhận trở thành Chủ nhóm.</li>
            <li>Bạn vẫn ở trong nhóm, chuyển sang Biên tập viên.</li>
            <li>
              Bạn mất quyền đổi vai trò người khác và quyền tạo link chia sẻ.
            </li>
          </ul>
          <label className={"flex items-center gap-2 text-sm"}>
            <Checkbox
              checked={checked}
              onCheckedChange={(value) => handleCheckedChange(value === true)}
            />
            Tôi hiểu mình sẽ mất quyền chủ nhóm
          </label>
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
            variant={"destructive"}
            onClick={handleConfirm}
            disabled={confirmDisabled}
            data-testid={"transfer-confirm"}
          >
            Chuyển quyền sở hữu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default TransferDialog;

