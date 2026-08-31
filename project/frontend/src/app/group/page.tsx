"use server";

import { LoaderModule } from "@/components/shared/loader-module";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { GroupContentWrapper } from "./_components/group-content-wrapper";
import { getAllGroupAction } from "@/modules/group-family/group-family.actions";

const NoFamilyMessage = () => (
  <div className="w-full h-screen flex justify-center items-center text-sm text-muted-foreground sm:text-base lg:text-lg">
    Bạn chưa tham gia gia đình nào.
  </div>
);

export default async function GroupPage({
  searchParams,
}: {
  searchParams: Promise<{ groupId?: string }>;
}) {
  const { groupId } = await searchParams;

  if (!groupId) {
    const groups = await getAllGroupAction();
    const groupList = Array.isArray(groups) ? groups : [];
    const firstGroup = groupList[0];

    if (firstGroup) {
      redirect(`/group?groupId=${firstGroup.id}`);
    }

    return <NoFamilyMessage />;
  }

  return (
    <Suspense fallback={<LoaderModule />}>
      <GroupContentWrapper groupId={groupId} />
    </Suspense>
  );
}
