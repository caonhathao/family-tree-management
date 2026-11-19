"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";
import { EventsPage } from "@/app/group/_components/events/events-page";

type SearchParams = { groupId?: string } | Promise<{ groupId?: string }>;

export default async function GroupEventsPage({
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
      redirect("/auth?callbackUrl=/group/events");
    }
    if (user.groupId) {
      redirect(`/group/events?groupId=${user.groupId}`);
    }
    redirect("/invite");
  }

  return <EventsPage groupId={groupId} />;
}

