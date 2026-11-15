"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";

type SearchParams = { groupId?: string } | Promise<{ groupId?: string }>;

export default async function GroupActivityPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const resolved =
    searchParams &&
    typeof (searchParams as Promise<unknown>).then === "function"
      ? await (searchParams as Promise<{ groupId?: string }>)
      : ((searchParams as { groupId?: string } | undefined) ?? {});
  const groupId = resolved?.groupId;

  if (!groupId) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;
    const me = accessToken ? await getCurrentUserAction() : null;
    const user = me?.user ?? null;
    if (!user) {
      redirect("/auth?callbackUrl=/group/activity");
    }
    if (user.groupId) {
      redirect(`/group/activity?groupId=${user.groupId}`);
    }
    redirect("/invite");
  }

  // VIEWER không được xem lịch sử thay đổi.
  try {
    const me = await getCurrentUserAction();
    const user = me?.user ?? null;
    if (user?.groupRole === "VIEWER") {
      redirect(`/group?groupId=${groupId}`);
    }
  } catch {
    // ignore: không có thông tin user, tiếp tục render.
  }

  return (
    <div
      className={
        "w-full h-full flex flex-col gap-2 p-4 text-sm sm:text-base lg:text-lg"
      }
    >
      <h1 className={"text-lg font-semibold"}>Lịch sử thay đổi</h1>
      <p>Nhóm: {groupId}</p>
      <p className={"text-muted-foreground"}>Đang phát triển...</p>
    </div>
  );
}
