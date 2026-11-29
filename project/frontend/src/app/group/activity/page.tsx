"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";
import { ActivityPage } from "@/app/group/_components/activity/activity-page";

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

  try {
    const me = await getCurrentUserAction();
    const user = me?.user ?? null;
    if (user?.groupRole === "VIEWER") {
      redirect(`/group?groupId=${groupId}`);
    }
  } catch {
    // ignore
  }

  return <ActivityPage groupId={groupId} />;
}

