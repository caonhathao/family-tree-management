"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AlbumGrid } from "./album-grid";
import { AlbumDialog } from "./album-dialog";
import {
  getAlbumsAction,
  createAlbumAction,
  deleteAlbumAction,
} from "@/modules/media/media.actions";
import type { IAlbumDto } from "@/modules/media/media.dto";

export interface MediaPageProps {
  groupId: string;
}

export function MediaPage({ groupId }: MediaPageProps) {
  const [albums, setAlbums] = React.useState<IAlbumDto[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedAlbumId, setSelectedAlbumId] = React.useState<string | null>(
    null,
  );

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAlbumsAction(groupId);
      if (Array.isArray(res)) setAlbums(res);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId) ?? null;

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createAlbumAction({ groupId, name: name.trim(), description });
    setName("");
    setDescription("");
    setOpenCreate(false);
    await refresh();
  };

  const handleDeleteAlbum = async (id: string) => {
    await deleteAlbumAction(id);
    setSelectedAlbumId(null);
    await refresh();
  };

  return (
    <div className={"flex flex-col gap-4 p-4"}>
      <p className={"sr-only"}>{groupId}</p>
      <div className={"flex items-center justify-between"}>
        <h1 className={"text-lg font-semibold"}>Ảnh</h1>
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button type={"button"}>Tạo album</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tạo album mới</DialogTitle>
            </DialogHeader>
            <div className={"flex flex-col gap-3"}>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={"Tên album"}
                aria-label={"Tên album"}
              />
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={"Mô tả"}
                aria-label={"Mô tả"}
              />
              <Button type={"button"} onClick={handleCreate}>
                Lưu
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
      ) : null}

      <AlbumGrid albums={albums} onSelect={(id) => setSelectedAlbumId(id)} />

      {selectedAlbum ? (
        <AlbumDialog
          album={selectedAlbum}
          groupId={groupId}
          onClose={() => setSelectedAlbumId(null)}
          onChanged={refresh}
          onDeleteAlbum={handleDeleteAlbum}
        />
      ) : null}
    </div>
  );
}

export default MediaPage;

