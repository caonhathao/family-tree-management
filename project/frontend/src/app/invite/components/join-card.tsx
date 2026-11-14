"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { joinGroupAction } from "@/modules/group-family/group-family.actions";

export function JoinCard({ token }: { token: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleJoin = () => {
    startTransition(async () => {
      const result = (await joinGroupAction(token)) as {
        groupId?: string;
        id?: string;
      } | null;
      const groupId = result?.groupId ?? result?.id;
      if (groupId) {
        router.push(`/group?groupId=${groupId}`);
      }
    });
  };

  return (
    <Button
      type={"button"}
      onClick={handleJoin}
      disabled={isPending}
      className={"w-full cursor-pointer"}
    >
      {isPending ? "Đang tham gia..." : "Tham gia"}
    </Button>
  );
}
