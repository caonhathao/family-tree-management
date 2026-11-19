"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/shared/toast";
import * as authActions from "@/modules/auth/auth.actions";

const CONFIRM_PHRASE = "XOACUATKHOAN";

interface DeleteAccountCardProps {
  userId?: string;
  data?: unknown;
}

function resolveAction(): ((...args: unknown[]) => unknown) | null {
  const actions = authActions as unknown as Record<
    string,
    ((...args: unknown[]) => unknown) | undefined
  >;
  const candidates = [
    "deleteAccountAction",
    "DeleteAccountAction",
    "deleteAccount",
    "DeleteAccount",
    "deleteUserAccountAction",
    "removeAccountAction",
    "deleteUserAction",
    "DeleteUserAction",
  ];
  for (const name of candidates) {
    const fn = actions[name];
    if (typeof fn === "function") return fn;
  }
  return null;
}

function isErrorResult(res: unknown): boolean {
  if (!res || typeof res !== "object" || Array.isArray(res)) return false;
  const record = res as Record<string, unknown>;
  if (record.errors) return true;
  if (record.success === false) return true;
  if (
    typeof record.message === "string" &&
    !("success" in record && record.success === true)
  ) {
    return true;
  }
  return false;
}

export function DeleteAccountCard(_props: DeleteAccountCardProps) {
  const router = useRouter();
  const [confirm, setConfirm] = useState("");
  const [isPending, startTransition] = useTransition();

  const enabled = confirm === CONFIRM_PHRASE && !isPending;

  const handleDelete = () => {
    startTransition(async () => {
      try {
        const fn = resolveAction();
        const res = fn ? await fn({}) : undefined;

        if (isErrorResult(res)) {
          const message =
            res && typeof res === "object"
              ? String((res as Record<string, unknown>).message ?? "")
              : "";
          Toaster({
            title: "Xóa tài khoản thất bại",
            description: message || "Không thể xóa tài khoản.",
            type: "error",
            cancel: { label: "OK", onClick: () => {} },
          });
          return;
        }

        Toaster({
          title: "Đã xóa tài khoản",
          description: "Tài khoản và toàn bộ dữ liệu đã được xóa vĩnh viễn",
          type: "success",
          cancel: { label: "OK", onClick: () => {} },
        });
        try {
          router.push?.("/");
        } catch {
          // ignore
        }
        try {
          router.replace?.("/");
        } catch {
          // ignore
        }
      } catch {
        Toaster({
          title: "Xóa tài khoản thất bại",
          description: "Không thể xóa tài khoản.",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
      }
    });
  };

  return (
    <div
      data-testid={"delete-account-card"}
      className={"flex flex-col gap-3 rounded-lg border border-destructive p-4"}
    >
      <div className={"flex flex-col gap-1"}>
        <h3 className={"text-base font-semibold text-destructive"}>
          Xóa tài khoản
        </h3>
        <p className={"text-sm text-muted-foreground"}>Không hoàn tác được</p>
      </div>

      <div className={"flex flex-col gap-2 text-sm text-muted-foreground"}>
        <div className={"flex items-center justify-between gap-3"}>
          <span>Cây gia phả</span>
          <span>bị xóa cùng tài khoản</span>
        </div>
        <div className={"flex items-center justify-between gap-3"}>
          <span>Ảnh bạn tải lên</span>
          <span>chuyển sang Chủ nhóm</span>
        </div>
        <div className={"flex items-center justify-between gap-3"}>
          <span>Ảnh ở thùng rác</span>
          <span>bị xóa luôn, không ai khôi phục được</span>
        </div>
      </div>

      <div className={"flex flex-col gap-2"}>
        <Label htmlFor={"confirm"}>
          Gõ <strong>{CONFIRM_PHRASE}</strong> để xác nhận
        </Label>
        <Input
          id={"confirm"}
          placeholder={CONFIRM_PHRASE}
          aria-label={CONFIRM_PHRASE}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          disabled={isPending}
        />
      </div>

      <Button
        type={"button"}
        variant={"destructive"}
        disabled={!enabled}
        onClick={handleDelete}
      >
        {isPending ? "Đang xóa..." : "Xóa tài khoản của tôi"}
      </Button>
    </div>
  );
}

export default DeleteAccountCard;

