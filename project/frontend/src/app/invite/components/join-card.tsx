"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthBanner } from "@/components/auth/auth-banner";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { joinGroupAction } from "@/modules/group-family/group-family.actions";

interface JoinError {
  /** Thông điệp hiển thị cho người dùng. */
  message: string;
  /** `true` khi link mời không còn hiệu lực (404 / INVITE_EXPIRED). */
  expired: boolean;
}

export function JoinCard({ token }: { token: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<JoinError | null>(null);

  const handleJoin = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = (await joinGroupAction(token)) as
          | {
              groupId?: string;
              id?: string;
              code?: number;
              message?: string;
              errors?: Record<string, string[]>;
            }
          | null
          | undefined;

        const groupId = result?.groupId ?? result?.id;
        if (groupId) {
          router.push(`/group?groupId=${groupId}`);
          return;
        }

        // Không có groupId → không được im lặng (Review: JoinCard silent failure).
        const code = result?.code;
        const expired =
          code === 404 ||
          !!result?.errors?.token?.some((e) => e === "INVITE_EXPIRED");
        setError({
          message: result?.message
            ? result.message
            : expired
              ? "Link mời không còn hiệu lực"
              : "Không thể tham gia nhóm lúc này",
          expired,
        });
      } catch (err) {
        const e = err as { statusCode?: number; message?: string };
        const expired = e?.statusCode === 404;
        setError({
          message:
            e?.message ||
            (expired
              ? "Link mời không còn hiệu lực"
              : "Không thể tham gia nhóm lúc này"),
          expired,
        });
      }
    });
  };

  return (
    <div className={"flex flex-col gap-3"}>
      {error ? (
        <AuthBanner tone={"danger"}>
          <span className={"flex flex-col gap-1"}>
            <span className={"font-semibold"}>Không vào được nhóm</span>
            <span>{error.message}</span>
          </span>
        </AuthBanner>
      ) : null}
      <Button
        type={"button"}
        onClick={handleJoin}
        disabled={isPending}
        className={"w-full cursor-pointer"}
      >
        {isPending ? (
          <>
            <Loader2
              className={"mr-2 size-4 animate-spin"}
              aria-hidden={"true"}
            />
            Đang tham gia...
          </>
        ) : (
          "Tham gia"
        )}
      </Button>
      <p className={"text-center text-xs text-muted-foreground"}>
        Tham gia nhóm để xem cây gia phả cùng mọi người.
      </p>
    </div>
  );
}
