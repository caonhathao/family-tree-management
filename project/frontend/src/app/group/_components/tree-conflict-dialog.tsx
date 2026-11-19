"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildOperations } from "@/lib/family/derive";
import { getFamilyTreeAction } from "@/modules/family/tree.actions";
import { AppDispatch, RootState } from "@/store";
import { conflictReloaded } from "@/store/family/familySlice";
import { selectDirty } from "@/store/family/familySelectors";
import type { ITreeData } from "@/types/tree.types";
import type { ChangeOperation } from "@/types/tree.types";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export interface TreeConflictDialogProps {
  groupId?: string;
  open?: boolean;
  openState?: boolean;
  onOpenChange?: (open: boolean) => void;
  setOpenState?: (open: boolean) => void;
}

function labelOp(op: ChangeOperation, origin: ITreeData | null): string {
  switch (op.type) {
    case "MEMBER_CREATE":
      return `Thêm người: ${op.data.fullName ?? op.clientRef}`;
    case "MEMBER_UPDATE": {
      const name =
        op.data.fullName ??
        origin?.members?.find((m) => m.id === op.id)?.fullName ??
        op.id;
      return `Cập nhật: ${name}`;
    }
    case "RELATION_CREATE":
      return "Thêm quan hệ";
    case "RELATION_DELETE":
      return "Xóa quan hệ";
    case "LAYOUT_SAVE":
      return "Lưu bố cục";
    default:
      return (op as { type: string }).type;
  }
}

export function TreeConflictDialog(props: TreeConflictDialogProps) {
  const dispatch = useDispatch<AppDispatch>();
  const origin = useSelector(
    (state: RootState) => state.family.origin,
  ) as ITreeData | null;
  const conflict = useSelector((state: RootState) => state.family.conflict);
  const dirty = useSelector((state: RootState) => selectDirty(state));

  const [internalOpen, setInternalOpen] = useState(true);

  const controlled = props.open !== undefined || props.openState !== undefined;
  const openValue = controlled
    ? Boolean(props.open ?? props.openState)
    : internalOpen;

  const setOpen = (next: boolean) => {
    if (props.setOpenState) props.setOpenState(next);
    if (props.onOpenChange) props.onOpenChange(next);
    if (!controlled) setInternalOpen(next);
  };

  const groupId = props.groupId ?? origin?.groupId;

  const ops = useMemo(
    () => (origin ? buildOperations(origin, dirty) : []),
    [origin, dirty],
  );

  const currentGeneration = conflict?.currentGeneration ?? 0;
  const originGeneration = origin?.generation ?? 0;

  const handleReload = async () => {
    if (groupId) {
      const tree = await getFamilyTreeAction(groupId);
      if (tree) {
        dispatch(conflictReloaded(tree));
        setOpen(false);
      }
    }
  };

  const handleContinue = () => {
    setOpen(false);
  };

  return (
    <Dialog open={openValue} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dữ liệu đã thay đổi</DialogTitle>
          <DialogDescription>
            {`Ai đó vừa lưu (thế hệ ${originGeneration} → ${currentGeneration}). Cây của bạn chưa mất gì — hãy tải lại rồi sửa tiếp.`}
          </DialogDescription>
        </DialogHeader>
        <div>
          <p className={"text-sm font-medium"}>Thay đổi chờ của bạn</p>
          <ul className={"mt-2 flex flex-col gap-1"}>
            {ops.map((op, idx) => (
              <li key={idx} className={"text-sm"}>
                {labelOp(op, origin)}
              </li>
            ))}
          </ul>
        </div>
        <DialogFooter>
          <Button type={"button"} variant={"outline"} onClick={handleContinue}>
            Giờ tôi sửa tiếp
          </Button>
          <Button type={"button"} onClick={handleReload}>
            Tải lại cây
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default TreeConflictDialog;

