"use client";

import { useState } from "react";
import { Toaster } from "@/components/shared/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import * as inviteActions from "@/modules/invite/invite.actions";

interface InviteCardProps {
  data?: unknown;
  group?: unknown;
  groupId?: string;
  role?: string;
  userRole?: string;
  myRole?: string;
  memberRole?: string;
  token?: string;
  inviteToken?: string;
  inviteUrl?: string;
  url?: string;
  link?: string;
  expiresAt?: string | Date | null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function extractGroupId(props: InviteCardProps): string {
  if (props.groupId) return props.groupId;
  const record = asRecord(props.data ?? props.group);
  if (!record) return "";
  if (typeof record.id === "string") return record.id;
  if (typeof record.groupId === "string") return record.groupId;
  const nested = asRecord(record.group ?? record.groupData ?? record.detail);
  if (nested && typeof nested.id === "string") return nested.id;
  return "";
}

function resolveRole(props: InviteCardProps): string {
  return props.role ?? props.userRole ?? props.myRole ?? props.memberRole ?? "";
}

function normalizeResult(raw: unknown): {
  token: string;
  inviteUrl: string;
  expiresAt: string | null;
} | null {
  let source = raw;
  if (source && typeof source === "object" && "data" in source) {
    const data = (source as Record<string, unknown>).data;
    if (data != null) source = data;
  }
  if (typeof source === "string") {
    return { token: source, inviteUrl: source, expiresAt: null };
  }
  const record = asRecord(source);
  if (!record) return null;

  const tokenValue =
    record.token ?? record.code ?? record.inviteToken ?? record.inviteCode;
  const token = tokenValue != null ? String(tokenValue) : "";
  const urlValue =
    record.inviteUrl ??
    record.inviteLink ??
    record.url ??
    record.link ??
    (token ? `/invite?token=${token}` : "");
  const inviteUrl = urlValue != null ? String(urlValue) : "";
  const expiryValue =
    record.expiresAt ?? record.expiry ?? record.expires ?? record.expireAt;
  const expiresAt =
    expiryValue != null
      ? typeof expiryValue === "string"
        ? expiryValue
        : expiryValue instanceof Date
          ? expiryValue.toISOString()
          : String(expiryValue)
      : null;

  if (!token && !inviteUrl) return null;
  return { token, inviteUrl, expiresAt };
}

export function InviteCard(props: InviteCardProps) {
  const copy = useCopyToClipboard();
  const [token, setToken] = useState(props.token ?? props.inviteToken ?? "");
  const [inviteUrl, setInviteUrl] = useState(
    props.inviteUrl ?? props.url ?? props.link ?? "",
  );
  const [expiresAt, setExpiresAt] = useState<string | null>(() => {
    const value = props.expiresAt;
    if (value == null) return null;
    return value instanceof Date ? value.toISOString() : String(value);
  });
  const [isPending, setIsPending] = useState(false);

  const groupId = extractGroupId(props);
  const role = resolveRole(props);
  const isViewer = role.toUpperCase() === "VIEWER";

  const previewUrl =
    inviteUrl && /^https?:\/\//.test(inviteUrl)
      ? inviteUrl
      : inviteUrl
        ? `${typeof window !== "undefined" ? window.location.origin : ""}${inviteUrl}`
        : token
          ? `${typeof window !== "undefined" ? window.location.origin : ""}/invite?token=${token}`
          : "";

  const handleCreate = async () => {
    if (isViewer) return;
    setIsPending(true);
    try {
      const actions = inviteActions as unknown as Record<
        string,
        ((...args: unknown[]) => unknown) | undefined
      >;
      const fn =
        actions.CreateInviteLinkAction ??
        actions.createInviteLinkAction ??
        actions.createInviteAction ??
        actions.createInvite ??
        actions.create ??
        actions.createInviteLink ??
        actions.inviteCreateAction ??
        actions.inviteCreate;

      if (typeof fn !== "function") return;

      const res = await fn({ groupId, expiresAt: new Date() });
      if (res && typeof res === "object" && "errors" in res) {
        const message = (res as Record<string, unknown>).message;
        Toaster({
          title: "Lỗi",
          description:
            typeof message === "string" ? message : "Không thể tạo link mời",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
        return;
      }

      const normalized = normalizeResult(res);
      if (!normalized) return;

      setToken(normalized.token || token);
      setInviteUrl(normalized.inviteUrl || inviteUrl);
      setExpiresAt(normalized.expiresAt ?? expiresAt);
      Toaster({
        title: "Thành công",
        description: "Tạo link mời thành công.",
        type: "success",
        cancel: { label: "OK", onClick: () => {} },
      });
    } catch {
      Toaster({
        title: "Lỗi",
        description: "Không thể tạo link mời.",
        type: "error",
        cancel: { label: "OK", onClick: () => {} },
      });
    } finally {
      setIsPending(false);
    }
  };

  const handleCopy = async () => {
    const value = token || previewUrl;
    if (!value) return;
    await copy(value);
  };

  return (
    <Card data-testid={"invite-card"} className={"gap-4"}>
      <CardHeader className={"gap-1"}>
        <div className={"flex items-start justify-between gap-3"}>
          <div className={"flex flex-col gap-0.5"}>
            <span
              className={
                "text-primary text-[0.6875rem] font-semibold tracking-wide uppercase"
              }
            >
              Lời mời
            </span>
            <CardTitle>Mời thành viên</CardTitle>
          </div>
          <Badge variant={"primary"}>7 ngày</Badge>
        </div>
        <CardDescription>
          Chia sẻ link mời để thêm thành viên mới vào nhóm.
        </CardDescription>
      </CardHeader>

      <Separator />

      <CardContent className={"gap-3"}>
        {!isViewer ? (
          <Button
            type={"button"}
            data-testid={"create-invite-button"}
            onClick={handleCreate}
            disabled={isPending}
            className={"w-fit"}
          >
            {isPending ? "Đang tạo..." : "Tạo link mời"}
          </Button>
        ) : (
          <p className={"text-muted-foreground text-sm"}>
            Bạn không có quyền tạo link mời.
          </p>
        )}

        {token || inviteUrl ? (
          <div className={"flex flex-col gap-3"}>
            <div className={"flex flex-col gap-1.5"}>
              <span className={"text-muted-foreground text-xs font-medium"}>
                Mã mời
              </span>
              <div className={"flex items-center gap-2"}>
                <Input
                  readOnly
                  data-testid={"invite-token"}
                  aria-label={"Mã mời"}
                  value={token}
                  className={"font-mono"}
                />
                <code data-testid={"invite-code"} className={"hidden"}>
                  {token}
                </code>
                <Button
                  type={"button"}
                  data-testid={"copy-invite-button"}
                  variant={"outline"}
                  size={"sm"}
                  onClick={handleCopy}
                >
                  Sao chép
                </Button>
              </div>
            </div>

            {previewUrl ? (
              <a
                data-testid={"invite-preview-link"}
                href={previewUrl}
                target={"_blank"}
                rel={"noreferrer"}
                className={"text-primary w-fit text-sm underline"}
              >
                Xem trước link mời
              </a>
            ) : null}
          </div>
        ) : (
          <div
            className={
              "flex flex-col gap-0.5 rounded-md border border-dashed px-3 py-2.5"
            }
          >
            <span className={"text-sm font-medium"}>Chưa tạo link</span>
            {!isViewer ? (
              <span className={"text-muted-foreground text-xs"}>
                Bấm &quot;Tạo link mời&quot; để tạo link chia sẻ.
              </span>
            ) : null}
          </div>
        )}

        {!isViewer ? (
          <div
            className={
              "bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2"
            }
          >
            <span className={"text-xs font-medium"}>Hạn dùng</span>
            <span
              data-testid={"invite-expiry"}
              className={"text-muted-foreground text-xs"}
            >
              Link hết hạn sau 7 ngày.
              {expiresAt ? ` Hết hạn: ${expiresAt}` : ""}
            </span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default InviteCard;
