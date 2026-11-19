"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  getTrashAction,
  restoreMediaAction,
  permanentDeleteTrashAction,
} from "@/modules/media/media.actions";
import type { IMediaDto } from "@/modules/media/media.dto";

export interface TrashPageProps {
  groupId: string;
}

export function TrashPage({ groupId }: TrashPageProps) {
  const [items, setItems] = React.useState<IMediaDto[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [deleter, setDeleter] = React.useState<"me" | "all">("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);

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

  const handlePermanentDelete = async (id: string) => {
    setBusyId(id);
    try {
      await permanentDeleteTrashAction(id);
      await refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={"flex flex-col gap-4 p-4"}>
      <p className={"sr-only"}>{groupId}</p>
      <div className={"flex items-center justify-between"}>
        <h1 className={"text-lg font-semibold"}>Thùng rác</h1>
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
        </div>
      </div>

      {loading ? (
        <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
      ) : null}

      {items.length === 0 ? (
        <p className={"text-sm text-muted-foreground"}>
          Thùng rác ảnh của bạn đang trống
        </p>
      ) : (
        <div className={"grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"}>
          {items.map((media) => (
            <div
              key={media.id}
              className={"flex flex-col gap-1 rounded border p-2"}
            >
              <img
                src={media.url}
                alt={media.id}
                className={"h-24 w-full object-cover"}
              />
              <span className={"text-xs font-medium"}>{media.id}</span>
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
                  Khôi phục
                </Button>
                <Button
                  type={"button"}
                  size={"sm"}
                  variant={"destructive"}
                  disabled={busyId === media.id}
                  onClick={() => handlePermanentDelete(media.id)}
                >
                  Xoá vĩnh viễn
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TrashPage;

