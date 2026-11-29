"use server";

import { apiClient } from "@/lib/api/api-client.lib";
import { apiRequest } from "@/lib/api/http.client";
import { ResponseFactory } from "@/lib/res/response.factory";
import type {
  IAlbumDto,
  IMediaDto,
  ICreateAlbumDto,
  IUploadMediaDto,
} from "./media.dto";

export async function getAlbumsAction(groupId: string) {
  try {
    const res = await apiRequest<IAlbumDto[]>(apiClient.albums.list.url, {
      method: apiClient.albums.list.method,
      query: { groupId },
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return [] as IAlbumDto[];
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function getAlbumAction(id: string) {
  try {
    const res = await apiRequest<IAlbumDto>(apiClient.albums.get.url(id), {
      method: apiClient.albums.get.method,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không có dữ liệu trả về" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function createAlbumAction(payload: ICreateAlbumDto) {
  try {
    const res = await apiRequest<IAlbumDto>(apiClient.albums.create.url, {
      method: apiClient.albums.create.method,
      body: payload,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể tạo album" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function deleteAlbumAction(id: string) {
  try {
    const res = await apiRequest<null>(apiClient.albums.delete.url(id), {
      method: apiClient.albums.delete.method,
    });
    if (res && res.success) return res;
    return ResponseFactory.error({ message: "Không thể xoá album" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function uploadMediaAction(payload: IUploadMediaDto) {
  try {
    const res = await apiRequest<IMediaDto>(apiClient.media.upload.url, {
      method: apiClient.media.upload.method,
      body: payload,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể tải ảnh lên" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function toggleHiddenMediaAction(id: string, hidden: boolean) {
  try {
    const res = await apiRequest<IMediaDto>(apiClient.media.update.url(id), {
      method: apiClient.media.update.method,
      body: { visibleMode: hidden ? "HIDDEN" : "PUBLIC" },
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể ẩn/hiện ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function softDeleteMediaAction(id: string, targetId?: string) {
  try {
    const res = await apiRequest<IMediaDto>(
      apiClient.media.delete.url(id, targetId),
      { method: apiClient.media.delete.method },
    );
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể xoá ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function assignMediaAction(mediaId: string, memberId: string) {
  try {
    const res = await apiRequest<{
      id: string;
      userId: string;
      groupId: string;
      avatarId: string;
      avatar: { url: string };
    }>(apiClient.media.assign.url(mediaId), {
      method: apiClient.media.assign.method,
      body: { memberId, mediaId },
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể gán ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function getMediaByGroupAction(groupId: string) {
  // mock has no direct list; derive from albums? Use trash? We'll just return [] placeholder.
  void groupId;
  return [] as IMediaDto[];
}

export async function getTrashAction(groupId?: string, deleter?: string) {
  try {
    const res = await apiRequest<IMediaDto[] | { items?: IMediaDto[] }>(
      apiClient.trash.listTrash.url(groupId),
      {
        method: apiClient.trash.listTrash.method,
        query: { groupId, deleter: deleter ?? "all" },
      },
    );
    if (res && "data" in res && res.data != undefined) {
      const d = res.data as
        | IMediaDto[]
        | { items?: IMediaDto[]; data?: IMediaDto[] };
      if (Array.isArray(d)) return d;
      if (Array.isArray(d?.items)) return d.items ?? [];
      if (Array.isArray(d?.data)) return d.data ?? [];
      return [] as IMediaDto[];
    }
    return [] as IMediaDto[];
  } catch (err: unknown) {
    return ResponseFactory.handleError(err) as never;
  }
}

export async function restoreMediaAction(id: string) {
  try {
    const res = await apiRequest<boolean>(apiClient.media.restore.url(id), {
      method: apiClient.media.restore.method,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể khôi phục ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function permanentDeleteTrashAction(id: string) {
  try {
    const res = await apiRequest<null>(
      apiClient.trash.permanentDelete.url(id),
      {
        method: apiClient.trash.permanentDelete.method,
      },
    );
    if (res && res.success) return res;
    return ResponseFactory.error({ message: "Không thể xoá vĩnh viễn" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

