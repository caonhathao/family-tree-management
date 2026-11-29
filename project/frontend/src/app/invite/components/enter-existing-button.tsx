"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function EnterExistingButton({ groupId }: { groupId: string }) {
  const router = useRouter();
  return (
    <Button
      type={"button"}
      onClick={() => router.push(`/group?groupId=${groupId}`)}
      className={"w-full cursor-pointer"}
    >
      Vào cây hiện có của tôi
    </Button>
  );
}

