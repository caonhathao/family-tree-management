"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AuthShell({
  mode,
  backHref,
  children,
}: {
  mode: "login" | "signup";
  backHref: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const isLogin = mode === "login";

  return (
    <div className={"flex w-full flex-col"}>
      <div className={"flex h-20 w-full items-center p-2"}>
        <Button
          variant={"outline"}
          size={"default"}
          className={
            "flex cursor-pointer flex-row gap-2 text-sm hover:shadow-sm active:scale-[0.98] sm:text-base"
          }
          onClick={() => router.push(backHref)}
        >
          ‹ Quay lại
        </Button>
      </div>
      <div className={"flex w-full flex-1 items-center justify-center"}>
        <div
          className={cn(
            "flex min-h-[31.25rem] w-full shadow-2xl md:w-[60%] lg:w-[60%]",
            isLogin ? "border-primary/30" : "border-accent/30",
            "rounded-lg border",
          )}
        >
          <div
            className={cn(
              "flex w-full flex-col lg:flex-row",
              isLogin ? "lg:flex-row-reverse" : "lg:flex-row",
            )}
          >
            <div className={"w-full"}>{children}</div>
            <div
              className={cn(
                "flex w-full flex-col items-center justify-center rounded-none p-10",
                isLogin
                  ? "bg-primary text-primary-foreground lg:rounded-tr-lg lg:rounded-br-lg"
                  : "bg-[var(--accent)] text-accent-foreground lg:rounded-tl-none lg:rounded-bl-lg",
              )}
            >
              <h2 className={"text-2xl font-bold"}>Chào bạn!</h2>
              <p className={"mt-2 text-center"}>
                {isLogin
                  ? "Nhập thông tin để tiếp tục"
                  : "Tạo tài khoản để dựng cây gia phả của riêng bạn"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

