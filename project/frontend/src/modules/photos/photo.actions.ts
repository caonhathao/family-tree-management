"use server";

import { apiClient } from "@/lib/api/api-client.lib";
import { apiRequest } from "@/lib/api/http.client";
import { ResponseFactory } from "@/lib/res/response.factory";
import type {
  IAlbumDto,
  IPhotoDto,
  ICreateAlbumDto,
  IUploadPhotoDto,
} from "./photo.dto";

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

export async function uploadPhotoAction(payload: IUploadPhotoDto) {
  try {
    const res = await apiRequest<IPhotoDto>(apiClient.photos.upload.url, {
      method: apiClient.photos.upload.method,
      body: payload,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể tải ảnh lên" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function toggleHiddenPhotoAction(id: string, hidden: boolean) {
  try {
    const res = await apiRequest<IPhotoDto>(apiClient.photos.update.url(id), {
      method: apiClient.photos.update.method,
      body: { hidden },
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể ẩn/hiện ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function softDeletePhotoAction(id: string) {
  try {
    const res = await apiRequest<IPhotoDto>(apiClient.photos.delete.url(id), {
      method: apiClient.photos.delete.method,
    });
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể xoá ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function assignPhotoAction(photoId: string, memberId: string) {
  try {
    const res = await apiRequest<{ photoId: string; memberId: string }>(
      apiClient.photos.assign.url(photoId),
      { method: apiClient.photos.assign.method, body: { memberId } },
    );
    if (res && "data" in res && res.data != undefined) return res.data;
    return ResponseFactory.error({ message: "Không thể gán ảnh" });
  } catch (err: unknown) {
    return ResponseFactory.handleError(err);
  }
}

export async function getPhotosByGroupAction(groupId: string) {
  // mock has no direct list; derive from albums? Use trash? We'll just return [] placeholder.
  void groupId;
  return [] as IPhotoDto[];
}
