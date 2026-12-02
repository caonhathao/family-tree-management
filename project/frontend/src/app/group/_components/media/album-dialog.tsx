"use client";

import React from "react";
import Image from "next/image";
import { Images, Eye, EyeOff, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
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
  const [lightbox, setLightbox] = React.useState<IMediaDto | null>(null);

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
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
    <>
      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
        <DialogContent className={"max-w-4xl"}>
          <DialogHeader>
            <DialogTitle>{data.title ?? data.name}</DialogTitle>
          </DialogHeader>
          <div className={"flex flex-col gap-4"}>
            <MediaUpload onUpload={handleUpload} albumId={album.id} />

            {loading ? (
              <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
            ) : null}

            {!loading && media.length === 0 ? (
              <Empty>
                <EmptyMedia>
                  <Images className={"size-6"} aria-hidden={"true"} />
                </EmptyMedia>
                <EmptyTitle>Chưa có ảnh nào</EmptyTitle>
                <EmptyDescription>
                  Tải ảnh lên để thêm vào album này.
                </EmptyDescription>
                <EmptyContent>
                  <Button type={"button"} size={"sm"} variant={"outline"}>
                    Tải ảnh lên
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <div
                className={
                  "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                }
              >
                {media.map((item) => (
                  <div
                    key={item.id}
                    className={
                      "group relative flex flex-col overflow-hidden rounded-lg border bg-card"
                    }
                  >
                    <div
                      className={
                        "relative aspect-[4/3] w-full overflow-hidden bg-muted"
                      }
                    >
                      <button
                        type={"button"}
                        onClick={() => setLightbox(item)}
                        className={"h-full w-full"}
                        aria-label={"Xem ảnh " + item.id}
                      >
                        <Image
                          src={item.url || item.imageUrl || "/img/unknow.webp"}
                          alt={item.id}
                          fill
                          sizes={
                            "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          }
                          className={
                            "object-cover transition group-hover:scale-105"
                          }
                        />
                      </button>
                      {item.hidden ? (
                        <span
                          className={
                            "absolute left-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-[0.65rem] text-muted-foreground"
                          }
                        >
                          Đã ẩn
                        </span>
                      ) : null}
                      <div
                        className={
                          "absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition group-hover:opacity-100"
                        }
                      >
                        <Button
                          type={"button"}
                          size={"icon-sm"}
                          variant={"secondary"}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleToggleHidden(item);
                          }}
                          aria-label={item.hidden ? "Hiện" : "Ẩn"}
                        >
                          {item.hidden ? (
                            <Eye className={"size-4"} />
                          ) : (
                            <EyeOff className={"size-4"} />
                          )}
                        </Button>
                        <Button
                          type={"button"}
                          size={"icon-sm"}
                          variant={"secondary"}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDeleteMedia(item);
                          }}
                          aria-label={"Xoá"}
                        >
                          <Trash2 className={"size-4"} />
                        </Button>
                        <Button
                          type={"button"}
                          size={"icon-sm"}
                          variant={"secondary"}
                          onClick={(event) => {
                            event.stopPropagation();
                            setAssigning(
                              assigning === item.id ? null : item.id,
                            );
                          }}
                          aria-label={"Gán"}
                        >
                          <UserPlus className={"size-4"} />
                        </Button>
                      </div>
                    </div>
                    <div className={"flex flex-col gap-1 px-2 py-2"}>
                      <span className={"truncate text-xs font-medium"}>
                        {item.id}
                      </span>
                      {item.pinnedMemberId ? (
                        <span className={"text-xs text-muted-foreground"}>
                          Đã gán: {item.pinnedMemberId}
                        </span>
                      ) : null}
                      {assigning === item.id ? (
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
                            onClick={() => handleAssign(item.id)}
                          >
                            OK
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={"flex justify-end"}>
              <Button
                type={"button"}
                variant={"destructive"}
                size={"sm"}
                onClick={handleDeleteAlbum}
              >
                Xoá album
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={lightbox !== null}
        onOpenChange={(v) => {
          if (!v) setLightbox(null);
        }}
      >
        <DialogContent className={"max-w-3xl"}>
          <DialogHeader>
            <DialogTitle>{lightbox?.id ?? "Ảnh"}</DialogTitle>
          </DialogHeader>
          {lightbox ? (
            <Image
              src={lightbox.url || lightbox.imageUrl || "/img/unknow.webp"}
              alt={lightbox.id}
              width={1200}
              height={800}
              sizes={"(max-width: 768px) 100vw, 768px"}
              className={"h-auto max-h-[70vh] w-full object-contain"}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AlbumDialog;
