"use client";

import { Toaster } from "@/components/shared/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { deleteEventAction } from "@/modules/events/event.actions";
import { IResponseEventDto } from "@/modules/events/event.dto";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { refreshEvents } from "@/store/events/eventsSlice";

export const DeleteEventDialog = ({
  event,
  openState,
  setOpenState,
}: {
  event: IResponseEventDto;
  openState: boolean;
  setOpenState: (open: boolean) => void;
}) => {
  const dispatch = useDispatch();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteEventAction(event.id);

    if (res && res.success) {
      Toaster({
        title: "Thành công",
        description: "Đã xóa sự kiện",
        type: "success",
      });
      dispatch(refreshEvents());
      setOpenState(false);
    } else {
      Toaster({
        title: "Lỗi",
        description: (res?.message as string) || "Không thể xóa sự kiện",
        type: "error",
      });
    }

    setDeleting(false);
  };

  return (
    <AlertDialog open={openState} onOpenChange={setOpenState}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle
            className={"flex items-center gap-2 text-destructive"}
          >
            <Trash2 className={"size-5"} />
            Xóa sự kiện
          </AlertDialogTitle>
          <AlertDialogDescription>
            Bạn có chắc chắn muốn xóa sự kiện{" "}
            <span className={"font-semibold text-foreground"}>
              &ldquo;{event.title}&rdquo;
            </span>
            ? Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div
          className={
            "rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          }
        >
          Sự kiện sẽ bị xóa vĩnh viễn khỏi nhóm.
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
          <AlertDialogAction
            variant={"destructive"}
            disabled={deleting}
            onClick={handleDelete}
            className={"hover:cursor-pointer"}
          >
            {deleting ? "Đang xóa..." : "Xóa vĩnh viễn"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
