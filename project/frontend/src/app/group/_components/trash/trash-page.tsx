"use client";

import React from "react";
import Image from "next/image";
import { Trash2, RotateCcw, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Empty,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Badge } from "@/components/ui/badge";
import {
  getTrashAction,
  restoreMediaAction,
  permanentDeleteTrashAction,
} from "@/modules/media/media.actions";
import type { IMediaDto } from "@/modules/media/media.dto";

export interface TrashPageProps {
  groupId: string;
}

function daysAgoLabel(iso?: string): string {
  if (!iso) return "Vừa xoá";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Xoá hôm nay";
  if (days === 1) return "Xoá 1 ngày trước";
  return `Xoá ${days} ngày trước`;
}

export function TrashPage({ groupId }: TrashPageProps) {
  const [items, setItems] = React.useState<IMediaDto[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [deleter, setDeleter] = React.useState<"me" | "all">("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [purgeTarget, setPurgeTarget] = React.useState<IMediaDto | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getTrashAction(groupId, deleter);
      if (Array.isArray(res)) setItems(res);
      else setItems([]);
    } finally {
      setLoading(false);
    }
  }, [groupId, deleter]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    void refresh();
  }, [refresh]);

  const handleRestore = async (id: string) => {
    setBusyId(id);
    try {
      await restoreMediaAction(id);
      await refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmPurge = async () => {
    if (!purgeTarget) return;
    const id = purgeTarget.id;
    setBusyId(id);
    try {
      await permanentDeleteTrashAction(id);
      setPurgeTarget(null);
      await refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={"flex flex-col gap-4 p-4"}>
      <p className={"sr-only"}>{groupId}</p>

      <div
        className={
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        <div>
          <p className={"text-xs text-muted-foreground"}>Kho lưu trữ</p>
          <h1 className={"text-lg font-semibold"}>Thùng rác</h1>
        </div>
        <div className={"flex gap-2"}>
          <Button
            type={"button"}
            variant={deleter === "me" ? "default" : "outline"}
            size={"sm"}
            onClick={() => setDeleter("me")}
          >
            Của tôi
          </Button>
          <Button
            type={"button"}
            variant={deleter === "all" ? "default" : "outline"}
            size={"sm"}
            onClick={() => setDeleter("all")}
          >
            Tất cả
          </Button>
          <Button type={"button"} size={"sm"} variant={"outline"} disabled>
            Dọn sạch
          </Button>
        </div>
      </div>

      <div
        className={
          "rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
        }
      >
        <span className={"font-medium"}>Xoá vĩnh viễn không hoàn tác.</span>
      </div>

      {loading ? (
        <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
      ) : null}

      {items.length === 0 ? (
        <Empty>
          <EmptyMedia>
            <Trash2 className={"size-6"} aria-hidden={"true"} />
          </EmptyMedia>
          <EmptyTitle>Thùng rác đang trống</EmptyTitle>
          <EmptyDescription>Ảnh bạn xoá sẽ hiện ở đây.</EmptyDescription>
          <EmptyContent>
            <Button size={"sm"} variant={"outline"}>
              <Images className={"size-4"} />
              Về album ảnh
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className={"grid grid-cols-2 gap-3 md:grid-cols-4"}>
          {items.map((media) => (
            <div
              key={media.id}
              className={
                "flex flex-col gap-2 overflow-hidden rounded-lg border bg-card"
              }
            >
              <div
                className={
                  "relative aspect-[4/3] w-full overflow-hidden bg-muted"
                }
              >
                <Image
                  src={media.url}
                  alt={media.id}
                  fill
                  sizes={
                    "(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  }
                  className={"object-cover"}
                />
                <Badge
                  variant={"secondary"}
                  className={
                    "absolute left-2 top-2 bg-background/80 text-[0.65rem]"
                  }
                >
                  {daysAgoLabel(media.deletedAt)}
                </Badge>
              </div>
              <div className={"flex flex-col gap-1 px-2 pb-2"}>
                <span className={"truncate text-xs font-medium"}>
                  {media.id}
                </span>
                {media.deleterName ? (
                  <span className={"text-xs text-muted-foreground"}>
                    Xoá bởi: {media.deleterName}
                  </span>
                ) : null}
                <div className={"flex flex-wrap gap-1"}>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    disabled={busyId === media.id}
                    onClick={() => handleRestore(media.id)}
                  >
                    <RotateCcw className={"size-3.5"} />
                    Khôi phục
                  </Button>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"ghost"}
                    className={"text-destructive hover:text-destructive"}
                    aria-label={"Xoá vĩnh viễn"}
                    disabled={busyId === media.id}
                    onClick={() => setPurgeTarget(media)}
                  >
                    <Trash2 className={"size-3.5"} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={purgeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setPurgeTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className={"text-destructive"}>
              Xoá vĩnh viễn ảnh này?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Không thể khôi phục.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {purgeTarget ? (
            <div
              className={
                "flex items-center gap-3 rounded-md border bg-muted/40 p-3"
              }
            >
              <Image
                src={purgeTarget.url}
                alt={purgeTarget.id}
                width={48}
                height={48}
                className={"h-12 w-12 rounded object-cover"}
              />
              <div className={"flex flex-col"}>
                <span className={"text-sm font-semibold"}>
                  {purgeTarget.id}
                </span>
                <span className={"text-xs text-muted-foreground"}>
                  {daysAgoLabel(purgeTarget.deletedAt)}
                </span>
              </div>
            </div>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busyId !== null}>
              Huỷ
            </AlertDialogCancel>
            <AlertDialogAction
              variant={"destructive"}
              disabled={busyId !== null}
              onClick={() => void handleConfirmPurge()}
            >
              {busyId !== null ? "Đang xoá..." : "Xoá vĩnh viễn"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default TrashPage;
