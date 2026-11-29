import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Hourglass } from "lucide-react";
import { format, parseISO } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { AuthBanner } from "@/components/auth/auth-banner";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";
import { getInviteGroupInfoAction } from "@/modules/group-family/group-family.actions";
import { JoinCard } from "./components/join-card";
import { CreateGroup } from "./components/create-group";
import { EnterExistingButton } from "./components/enter-existing-button";

type SearchParams = { token?: string } | Promise<{ token?: string }>;

export default async function InvitePage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const resolved =
    searchParams &&
    typeof (searchParams as Promise<unknown>).then === "function"
      ? await (searchParams as Promise<{ token?: string }>)
      : (searchParams as { token?: string } | undefined);

  const token =
    typeof (resolved as { get?: (key: string) => string | null } | undefined)
      ?.get === "function"
      ? ((resolved as { get: (key: string) => string | null }).get("token") ??
        "")
      : (resolved?.token ?? "");

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  // Resolve user hiện tại qua `apiRequest` seam — chạy được cho cả mock mode
  // lẫn real mode. Page-level code KHÔNG được import `@/mocks` (chỉ seam
  // `http.client` và nhánh mock của `proxy.ts` được).
  const me = accessToken ? await getCurrentUserAction() : null;
  const currentUser = me?.user ?? null;
  const isLoggedIn = !!currentUser;

  if (!token) {
    if (!isLoggedIn) {
      redirect("/auth?mode=register&callbackUrl=/invite");
    }

    const existingGroupId = currentUser?.groupId ?? null;
    const existingGroupName = currentUser?.groupName ?? null;

    if (existingGroupId) {
      return (
        <div
          className={"w-full min-h-screen flex justify-center items-center p-4"}
        >
          <Card className={"w-full max-w-[34rem]"}>
            <CardContent className={"flex flex-col gap-4 p-6"}>
              <h3 className={"text-lg font-semibold"}>Bạn đã có một cây rồi</h3>
              <p className={"text-sm text-muted-foreground"}>
                Một tài khoản chỉ quản lý được một cây gia phả.
              </p>
              <AuthBanner tone={"warn"}>
                {currentUser?.email ?? "Tài khoản của bạn"} đã là chủ của cây “
                {existingGroupName ?? "cây gia phả hiện có"}”.
              </AuthBanner>
              <EnterExistingButton groupId={existingGroupId} />
            </CardContent>
          </Card>
        </div>
      );
    }

    return <CreateGroup />;
  }

  const info = (await getInviteGroupInfoAction(token)) as {
    inviterName?: string;
    groupName?: string;
    name?: string;
    role?: string;
    expiresAt?: string;
    sender?: { fullName?: string } | null;
  } | null;

  const inviterName = info?.inviterName ?? info?.sender?.fullName ?? "";
  const groupName = info?.groupName ?? info?.name ?? "";
  const isValid = !!info && (!!inviterName || !!groupName);

  if (!isValid) {
    return (
      <div
        className={"w-full min-h-screen flex justify-center items-center p-4"}
      >
        <Card className={"w-full max-w-sm text-center"}>
          <CardContent className={"flex flex-col items-center gap-3 p-6"}>
            <Hourglass className={"size-8"} aria-hidden={"true"} />
            <div className={"font-semibold"}>Link mời không còn hiệu lực</div>
            <p className={"text-sm text-muted-foreground text-center"}>
              Link này đã <strong>hết hạn</strong> hoặc{" "}
              <strong>không tồn tại</strong> (bị thu hồi). Nhờ chủ nhóm tạo link
              mới để vào nhóm.
            </p>
            <Link
              href={"/"}
              className={
                "inline-flex h-10 items-center justify-center rounded-md border border-[var(--border)] px-4 text-sm font-medium"
              }
            >
              Về trang chủ
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const expiresAt = info?.expiresAt
    ? format(parseISO(info.expiresAt), "dd/MM/yyyy")
    : "";

  return (
    <div className={"w-full min-h-screen flex justify-center items-center p-4"}>
      <Card className={"w-full max-w-sm"}>
        <CardContent className={"flex flex-col gap-4 p-6"}>
          <div className={"flex items-center gap-3"}>
            <span
              className={
                "flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold"
              }
            >
              {inviterName.charAt(0) || "N"}
            </span>
            <div>
              <div className={"font-semibold"}>
                {inviterName} mời bạn vào nhóm
              </div>
              <div className={"text-sm text-muted-foreground"}>{groupName}</div>
            </div>
          </div>

          <div className={"flex items-center justify-between text-sm"}>
            <span className={"text-muted-foreground"}>Vai trò khi vào</span>
            <span className={"flex items-center gap-2"}>
              <span
                className={
                  "rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                }
              >
                Người xem
              </span>
              <span className={"text-xs text-muted-foreground"}>
                không sửa được cây
              </span>
            </span>
          </div>

          <div className={"font-semibold text-[1.05rem]"}>
            Bạn có muốn tham gia nhóm này không?
          </div>

          {isLoggedIn ? (
            <JoinCard token={token} />
          ) : (
            <>
              <Link
                href={`/auth?mode=login&callbackUrl=${encodeURIComponent(
                  `/invite?token=${token}`,
                )}&token=${encodeURIComponent(token)}`}
                className={
                  "inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                }
              >
                Đăng nhập và tham gia
              </Link>
              <p className={"text-center text-sm text-muted-foreground"}>
                Chưa có tài khoản?{" "}
                <Link
                  href={`/auth?mode=register&callbackUrl=${encodeURIComponent(
                    `/invite?token=${token}`,
                  )}&token=${encodeURIComponent(token)}`}
                  className={"underline"}
                >
                  Đăng ký và tham gia
                </Link>
              </p>
            </>
          )}

          {expiresAt ? (
            <p className={"text-center text-xs text-muted-foreground"}>
              Link hết hạn: {expiresAt}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

