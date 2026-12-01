"use client";

import React from "react";
import { Images } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IAlbumDto } from "@/modules/media/media.dto";

export interface AlbumGridProps {
  albums: IAlbumDto[];
  onSelect?: (albumId: string) => void;
  onOpen?: (albumId: string) => void;
  onSelectAlbum?: (albumId: string) => void;
  onOpenAlbum?: (albumId: string) => void;
  onClick?: (albumId: string) => void;
  onClickAlbum?: (albumId: string) => void;
}

export function AlbumGrid({
  albums,
  onSelect,
  onOpen,
  onSelectAlbum,
  onOpenAlbum,
  onClick,
  onClickAlbum,
}: AlbumGridProps) {
  const open = (id: string) => {
    onSelect?.(id);
    onOpen?.(id);
    onSelectAlbum?.(id);
    onOpenAlbum?.(id);
    onClick?.(id);
    onClickAlbum?.(id);
  };

  return (
    <div className={"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
      {albums.map((album) => {
        const title = album.title ?? album.name;
        const count = album.mediaIds?.length ?? album.media?.length ?? 0;
        const created = album.createdAt
          ? new Date(album.createdAt).toLocaleDateString("vi-VN")
          : "";
        return (
          <button
            key={album.id}
            type={"button"}
            onClick={() => open(album.id)}
            className={
              "group flex flex-col overflow-hidden rounded-xl border bg-card text-left shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            }
          >
            <div
              className={
                "relative aspect-[4/3] w-full overflow-hidden bg-muted p-1"
              }
            >
              <div className={"grid h-full grid-cols-3 grid-rows-2 gap-1"}>
                <div
                  className={
                    "col-span-2 row-span-2 flex items-center justify-center rounded-lg bg-background/60"
                  }
                >
                  <Images
                    className={"size-10 text-muted-foreground/60"}
                    aria-hidden={"true"}
                  />
                </div>
                <div
                  className={
                    "flex items-center justify-center rounded-lg bg-background/60"
                  }
                >
                  <Images
                    className={"size-5 text-muted-foreground/60"}
                    aria-hidden={"true"}
                  />
                </div>
                <div
                  className={
                    "flex items-center justify-center rounded-lg bg-background/60"
                  }
                >
                  <Images
                    className={"size-5 text-muted-foreground/60"}
                    aria-hidden={"true"}
                  />
                </div>
              </div>
            </div>
            <div className={"flex flex-col gap-1 p-3"}>
              <div className={"flex items-center justify-between gap-2"}>
                <span className={"truncate font-semibold text-sm"}>
                  {title}
                </span>
                <Badge variant={"secondary"} className={"text-xs"}>
                  {count} ảnh
                </Badge>
              </div>
              <span className={"text-xs text-muted-foreground"}>
                {created ? `tạo ${created}` : "Chưa có ảnh"}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default AlbumGrid;
