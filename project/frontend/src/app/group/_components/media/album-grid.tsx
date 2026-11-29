"use client";

import React from "react";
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
    <div className={"grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"}>
      {albums.map((album) => (
        <button
          key={album.id}
          type={"button"}
          onClick={() => open(album.id)}
          className={
            "flex flex-col gap-1 rounded border p-3 text-left hover:bg-accent"
          }
        >
          <span className={"font-medium"}>{album.title ?? album.name}</span>
          <span className={"text-xs text-muted-foreground"}>
            {album.mediaIds?.length ?? album.media?.length ?? 0} ảnh
          </span>
        </button>
      ))}
    </div>
  );
}

export default AlbumGrid;

