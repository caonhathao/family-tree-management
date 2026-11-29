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
  uploadMediaAction,
  toggleHiddenMediaAction,
  softDeleteMediaAction,
  assignMediaAction,
  deleteAlbumAction,
} from "@/modules/media/media.actions";
import type { IAlbumDto, IMediaDto } from "@/modules/media/media.dto";
import { MediaUpload } from "./media-upload";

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

  const media: IMediaDto[] = data.media ?? [];

  const handleUpload = async (file?: File) => {
    const url = file ? URL.createObjectURL(file) : undefined;
    await uploadMediaAction({ groupId, albumId: album.id, url });
    await refresh();
    await onChanged?.();
  };

  const handleToggleHidden = async (media: IMediaDto) => {
    await toggleHiddenMediaAction(media.id, !media.hidden);
    await refresh();
  };

  const handleDeleteMedia = async (media: IMediaDto) => {
    await softDeleteMediaAction(media.id);
    await refresh();
    await onChanged?.();
  };

  const handleAssign = async (mediaId: string) => {
    if (!memberId.trim()) return;
    await assignMediaAction(mediaId, memberId.trim());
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
          <MediaUpload onUpload={handleUpload} />
          {loading ? (
            <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
          ) : null}
          <div className={"grid grid-cols-2 gap-3 sm:grid-cols-3"}>
            {media.map((media) => (
              <div
                key={media.id}
                className={"flex flex-col gap-1 rounded border p-2"}
              >
                <img
                  src={media.url}
                  alt={media.id}
                  className={"h-24 w-full object-cover"}
                />
                <div className={"flex flex-wrap gap-1"}>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => handleToggleHidden(media)}
                  >
                    {media.hidden ? "Hiện" : "Ẩn"}
                  </Button>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => handleDeleteMedia(media)}
                  >
                    Xoá
                  </Button>
                  <Button
                    type={"button"}
                    size={"sm"}
                    variant={"outline"}
                    onClick={() =>
                      setAssigning(assigning === media.id ? null : media.id)
                    }
                  >
                    Gán
                  </Button>
                </div>
                {assigning === media.id ? (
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
                      onClick={() => handleAssign(media.id)}
                    >
                      OK
                    </Button>
                  </div>
                ) : null}
                {media.pinnedMemberId ? (
                  <span className={"text-xs text-muted-foreground"}>
                    Đã gán: {media.pinnedMemberId}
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

