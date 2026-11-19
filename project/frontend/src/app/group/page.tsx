"use server";

import { LoaderModule } from "@/components/shared/loader-module";
import { Suspense } from "react";
import { GroupContentWrapper } from "./_components/group-content-wrapper";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/modules/auth/auth.actions";

export default async function GroupPage({
  searchParams,
}: {
  searchParams: Promise<{ groupId?: string }>;
}) {
  const { groupId } = await searchParams;

  if (!groupId) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;
    const me = accessToken ? await getCurrentUserAction() : null;
    const user = me?.user ?? null;
    if (!user) {
      redirect("/auth?callbackUrl=/group");
    }
    if (user.groupId) {
      redirect(`/group?groupId=${user.groupId}`);
    }
    redirect("/invite");
  }

  return (
    <Suspense fallback={<LoaderModule />}>
      <GroupContentWrapper groupId={groupId} />
    </Suspense>
  );
}

