"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useTransition, Suspense } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthBanner } from "@/components/auth/auth-banner";
import { Toaster } from "@/components/shared/toast";
import { forgotPasswordAction } from "@/modules/auth/auth.actions";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoaderModule } from "@/components/shared/loader-module";
import { Mail } from "lucide-react";

function ForgotPasswordSentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const email = searchParams.get("email") || "";

  const onResend = () => {
    startTransition(async () => {
      await forgotPasswordAction({ email });
      Toaster({
        title: "Đã gửi",
        description: "Đã gửi link đặt lại mật khẩu.",
        type: "success",
        cancel: { label: "OK", onClick: () => {} },
      });
    });
  };

  return (
    <AuthShell mode={"signup"} backHref={"/auth/forgot-password"}>
      <Card className={"border-0 shadow-none"}>
        <CardHeader>
          <CardTitle>Đã gửi link</CardTitle>
          <CardDescription>Kiểm tra hộp thư của bạn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className={"flex flex-col gap-4"}>
            <AuthBanner tone={"info"}>
              <Mail className={"mt-0.5 size-4 shrink-0"} />
              Nếu email này đã đăng ký, bạn sẽ nhận được link đặt lại mật khẩu
              trong vài phút. Câu trả lời này giống nhau dù email có tồn tại hay
              không.
            </AuthBanner>
            <div className={"rounded-md border bg-muted px-3 py-2"}>
              <div className={"text-xs text-muted-foreground"}>
                Email vừa dùng
              </div>
              <div className={"font-semibold"}>{email}</div>
            </div>
            <div className={"flex gap-2"}>
              <Button
                type={"button"}
                variant={"outline"}
                size={"sm"}
                disabled={isPending}
                onClick={onResend}
              >
                Gửi lại
              </Button>
              <Button
                type={"button"}
                variant={"link"}
                size={"sm"}
                onClick={() => router.push("/auth?mode=login")}
              >
                Về đăng nhập
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className={"h-screen w-full flex items-center justify-center"}>
          <LoaderModule />
        </div>
      }
    >
      <ForgotPasswordSentPage />
    </Suspense>
  );
}

