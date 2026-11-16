"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getAlbumAction,
  uploadPhotoAction,
  toggleHiddenPhotoAction,
  softDeletePhotoAction,
  assignPhotoAction,
  deleteAlbumAction,
} from "@/modules/photos/photo.actions";
import type { IAlbumDto, IPhotoDto } from "@/modules/photos/photo.dto";
import { PhotoUpload } from "./photo-upload";

export interface AlbumDialogProps {
  album: IAlbumDto;
  groupId: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onChanged?: () => void | Promise<void>;
  onDeleteAlbum?: (id: string) => void | Promise<void>;
}

export function AlbumDialog({
  album,
  groupId,
  open: openProp,
  onOpenChange,
  onClose,
  onChanged,
  onDeleteAlbum,
}: AlbumDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(true);
  const open = openProp ?? internalOpen;
  const setOpen = (v: boolean) => {
    setInternalOpen(v);
    onOpenChange?.(v);
  };
  const [data, setData] = React.useState<IAlbumDto>(album);
  const [loading, setLoading] = React.useState(false);
  const [assigning, setAssigning] = React.useState<string | null>(null);
  const [memberId, setMemberId] = React.useState("");

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAlbumAction(album.id);
      if (res && "id" in (res as object)) setData(res as IAlbumDto);
    } finally {
      setLoading(false);
    }
  }, [album.id]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const close = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
    onClose?.();
  };

  const photos: IPhotoDto[] = data.photos ?? [];

  const handleUpload = async (file?: File) => {
    const url = file ? URL.createObjectURL(file) : undefined;
    await uploadPhotoAction({ groupId, albumId: album.id, url });
    await refresh();
    await onChanged?.();
  };

  const handleToggleHidden = async (photo: IPhotoDto) => {
    await toggleHiddenPhotoAction(photo.id, !photo.hidden);
    await refresh();
  };

  const handleDeletePhoto = async (photo: IPhotoDto) => {
    await softDeletePhotoAction(photo.id);
    await refresh();
    await onChanged?.();
  };

  const handleAssign = async (photoId: string) => {
    if (!memberId.trim()) return;
    await assignPhotoAction(photoId, memberId.trim());
    setAssigning(null);
    await refresh();
  };

  const handleDeleteAlbum = async () => {
    if (onDeleteAlbum) await onDeleteAlbum(album.id);
    else await deleteAlbumAction(album.id);
    close();
    await onChanged?.();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
      <DialogContent className={"max-w-3xl"}>
        <DialogHeader>
          <DialogTitle>{data.title ?? data.name}</DialogTitle>
        </DialogHeader>
        <div className={"flex flex-col gap-3"}>
          <PhotoUpload onUpload={handleUpload} />
          {loading ? (
            <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
          ) : null}
          <div className={"grid grid-cols-2 gap-3 sm:grid-cols-3"}>
            {photos.map((photo) => (
              <div
                key={photo.id}
                className={"flex flex-col gap-1 rounded border p-2"}
              >
                <img
                  src={photo.url}
                  alt={photo.id}
                  className={"h-24 w-full object-cover"}
                />
                <div className={"flex flex-wrap gap-1"}>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => handleToggleHidden(photo)}
                  >
                    {photo.hidden ? "Hiện" : "Ẩn"}
                  </Button>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => handleDeletePhoto(photo)}
                  >
                    Xoá
                  </Button>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() =>
                      setAssigning(assigning === photo.id ? null : photo.id)
                    }
                  >
                    Gán
                  </Button>
                </div>
                {assigning === photo.id ? (
                  <div className={"flex gap-1"}>
                    <Input
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      placeholder={"Member id"}
                      aria-label={"Member id"}
                    />
                    <Button
                      type={"button"}
                      size={"sm"}
                      onClick={() => handleAssign(photo.id)}
                    >
                      OK
                    </Button>
                  </div>
                ) : null}
                {photo.pinnedMemberId ? (
                  <span className={"text-xs text-muted-foreground"}>
                    Đã gán: {photo.pinnedMemberId}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <div className={"flex justify-end"}>
            <Button
              type={"button"}
              variant={"destructive"}
              onClick={handleDeleteAlbum}
            >
              Xoá album
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default AlbumDialog;
