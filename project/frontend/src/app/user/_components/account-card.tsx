"use client";

import { Toaster } from "@/components/shared/toast";
import unknownImage from "../../../../public/img/unknow.webp";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as userActions from "@/modules/user/user.actions";
import { IResponseUserDto } from "@/modules/user/user.dto";
import { ApiResponse } from "@/types/api.types";
import { useEffect, useState } from "react";
import { useTransition } from "react";

type AccountData =
  | IResponseUserDto
  | ApiResponse<IResponseUserDto, unknown>
  | null
  | undefined;

export interface AccountCardProps {
  data?: AccountData;
  user?: AccountData;
  profile?: AccountData;
  initialData?: AccountData;
  userId?: string;
}

function resolveData(
  props: AccountCardProps,
  loaded: AccountData,
): AccountData {
  return (
    props.data ?? props.user ?? props.profile ?? props.initialData ?? loaded
  );
}

function extractUser(data: AccountData): IResponseUserDto | null {
  if (!data) return null;
  if ("errors" in data) return null;
  if ("userProfile" in data) return data as IResponseUserDto;
  return null;
}

export function AccountCard(props: AccountCardProps) {
  const [loadedData, setLoadedData] = useState<AccountData>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [editedName, setEditedName] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const data = resolveData(props, loadedData);
  const user = extractUser(data);
  const userId = props.userId ?? user?.id ?? "";
  const email = user?.email ?? "";
  const name = editedName ?? user?.userProfile?.fullName ?? "";
  const avatar = avatarPreview ?? user?.userProfile?.avatar ?? unknownImage.src;

  useEffect(() => {
    const hasPropData =
      props.data ?? props.user ?? props.profile ?? props.initialData;
    if (hasPropData) return;
    if (loadedData) return;
    let cancelled = false;
    (async () => {
      try {
        const actions = userActions as unknown as Record<
          string,
          ((...args: unknown[]) => unknown) | undefined
        >;
        const res = (await actions.getUserDetailAction?.(
          "self",
        )) as AccountData;
        if (!cancelled) setLoadedData(res);
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [props.data, props.user, props.profile, props.initialData, loadedData]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!file) return;
    setAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setAvatarFile(file);
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const actions2 = userActions as unknown as Record<
          string,
          ((...args: unknown[]) => unknown) | undefined
        >;
        const action =
          actions2.UpdateUserInfoAction ??
          actions2.updateUserAction ??
          actions2.updateUser;
        if (typeof action !== "function") return;
        const payload = { fullName: name };
        if (avatarFile) {
          await action(userId, payload, avatarFile);
        } else {
          await action(userId, payload);
        }
        Toaster({
          title: "Thành công",
          description: "Lưu thông tin thành công.",
          type: "success",
          cancel: { label: "OK", onClick: () => {} },
        });
      } catch {
        Toaster({
          title: "Thất bại",
          description: "Không thể lưu thông tin.",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
      }
    });
  };

  return (
    <div className={"flex flex-col gap-4"}>
      <div className={"flex flex-wrap items-center gap-3"}>
        <Image
          src={avatar}
          alt={"avatar"}
          width={64}
          height={64}
          unoptimized
          className={"h-16 w-16 rounded-full object-cover"}
        />
        <div className={"flex-1"}>
          <div className={"font-semibold"}>
            {user?.userProfile?.fullName ?? name}
          </div>
          <div className={"text-sm text-muted-foreground"}>{email}</div>
        </div>
        <label htmlFor={"avatar-input"}>
          <Button
            type={"button"}
            variant={"outline"}
            size={"sm"}
            onClick={() => document.getElementById("avatar-input")?.click()}
          >
            Đổi ảnh
          </Button>
        </label>
        <input
          id={"avatar-input"}
          type={"file"}
          accept={"image/*"}
          className={"hidden"}
          onChange={handleAvatarChange}
          aria-label={"Đổi ảnh"}
        />
      </div>

      <div
        className={"rounded-md border border-amber-200 bg-amber-50 p-3 text-sm"}
      >
        Đổi ảnh hồ sơ không làm đổi ảnh đã ghim trên cây. Ảnh trên node là bản
        chụp tại thời điểm ghim.
      </div>

      <div className={"flex flex-col gap-2"}>
        <Label htmlFor={"displayName"}>Tên hiển thị</Label>
        <Input
          id={"displayName"}
          value={name}
          onChange={(e) => setEditedName(e.target.value)}
          aria-label={"Tên hiển thị"}
        />
      </div>

      <div className={"flex items-center gap-3"}>
        <a
          href={"/user/secure"}
          className={
            "inline-flex items-center rounded-md border px-3 py-1.5 text-sm hover:shadow-sm"
          }
        >
          Đổi mật khẩu
        </a>
        <Button
          type={"button"}
          onClick={handleSave}
          disabled={isPending}
          className={"ml-auto"}
        >
          {isPending ? "Đang lưu..." : "Lưu thông tin"}
        </Button>
      </div>
    </div>
  );
}

export default AccountCard;
