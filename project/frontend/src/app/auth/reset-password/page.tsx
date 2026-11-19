"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useTransition, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { IResetPasswordDto } from "@/modules/auth/auth.dto";
import { ResetPasswordSchema } from "@/modules/auth/auth.client-schemas";
import { resetPasswordAction } from "@/modules/auth/auth.actions";
import { Toaster } from "@/components/shared/toast";
import { AuthBanner } from "@/components/auth/auth-banner";
import { AuthShell } from "@/components/auth/auth-shell";
import { AlertTriangle } from "lucide-react";
import { LoaderModule } from "@/components/shared/loader-module";

function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const [isPending, startTransition] = useTransition();
  const [ack, setAck] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<IResetPasswordDto & { confirmPassword: string }>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onChange",
  });

  const onSubmit = (values: { password: string; confirmPassword: string }) => {
    if (!ack) return;
    startTransition(async () => {
      try {
        const result = await resetPasswordAction({
          password: values.password,
          token,
        });
        const r = result as
          | {
              success?: boolean;
              code?: number;
              errors?: Record<string, string[]>;
              message?: string;
            }
          | undefined;
        if (!r || r.success === false) {
          if (
            r?.code === 400 ||
            r?.errors?.token?.some((e) => e === "RESET_TOKEN_INVALID")
          ) {
            setInvalid(true);
            return;
          }
          Toaster({
            title: "Đặt lại thất bại",
            description: r?.message || "Đặt lại thất bại",
            type: "error",
            cancel: { label: "OK", onClick: () => {} },
          });
          return;
        }
        Toaster({
          title: "Đã đổi mật khẩu",
          description: "Bạn đã bị đăng xuất khỏi mọi thiết bị.",
          type: "success",
          cancel: { label: "OK", onClick: () => {} },
        });
        setSuccess(true);
      } catch (e) {
        const err = e as {
          statusCode?: number;
          errors?: Record<string, string[]>;
          message?: string;
        };
        if (
          err?.statusCode === 400 ||
          err?.errors?.token?.includes("RESET_TOKEN_INVALID")
        ) {
          setInvalid(true);
          return;
        }
        Toaster({
          title: "Đặt lại thất bại",
          description: err?.message || "Đặt lại thất bại",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
      }
    });
  };

  if (!token) {
    return (
      <AuthShell mode={"signup"} backHref={"/auth?mode=login"}>
        <Card className={"border-0 shadow-none"}>
          <CardHeader>
            <CardTitle>Đặt mật khẩu mới</CardTitle>
            <CardDescription>Chọn mật khẩu mới cho tài khoản</CardDescription>
          </CardHeader>
          <CardContent>
            <AuthBanner tone={"danger"}>Link đặt lại không hợp lệ</AuthBanner>
            <div className={"mt-4 text-center"}>
              <Button
                type={"button"}
                variant={"link"}
                onClick={() => router.push("/auth?mode=login")}
              >
                Về đăng nhập
              </Button>
            </div>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  if (invalid) {
    return (
      <AuthShell mode={"signup"} backHref={"/auth?mode=login"}>
        <Card className={"border-0 shadow-none"}>
          <CardHeader>
            <CardTitle>Đặt mật khẩu mới</CardTitle>
            <CardDescription>Chọn mật khẩu mới cho tài khoản</CardDescription>
          </CardHeader>
          <CardContent>
            <AuthBanner tone={"danger"}>
              Link đặt lại không hợp lệ hoặc đã hết hạn.
            </AuthBanner>
            <div className={"mt-4 text-center"}>
              <Button
                type={"button"}
                variant={"link"}
                onClick={() => router.push("/auth?mode=login")}
              >
                Về đăng nhập
              </Button>
            </div>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode={"signup"} backHref={"/auth?mode=login"}>
      <Card className={"border-0 shadow-none"}>
        <CardHeader>
          <CardTitle>Đặt mật khẩu mới</CardTitle>
          <CardDescription>Chọn mật khẩu mới cho tài khoản</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <AuthBanner tone={"warn"}>
                <AlertTriangle className={"mt-0.5 size-4 shrink-0"} />
                Đổi mật khẩu sẽ khiến bạn bị đăng xuất khỏi mọi thiết bị, kể cả
                những thiết bị đang dùng cây này.
              </AuthBanner>
              <Field>
                <Label htmlFor={"p1"}>Mật khẩu mới</Label>
                <Input
                  id={"p1"}
                  type={"password"}
                  placeholder={"Mật khẩu mới"}
                  {...register("password")}
                />
                {errors.password && (
                  <span className={"text-xs text-red-500"}>
                    {errors.password.message}
                  </span>
                )}
              </Field>
              <Field>
                <Label htmlFor={"p2"}>Nhập lại mật khẩu mới</Label>
                <Input
                  id={"p2"}
                  type={"password"}
                  placeholder={"Nhập lại mật khẩu mới"}
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <span className={"text-xs text-red-500"}>
                    {errors.confirmPassword.message}
                  </span>
                )}
              </Field>
              <Field>
                <label className={"flex items-center gap-2 text-sm"}>
                  <Checkbox
                    checked={ack}
                    onCheckedChange={(v) => setAck(v === true)}
                  />
                  <span>
                    Tôi hiểu mình sẽ phải đăng nhập lại ở mọi thiết bị
                  </span>
                </label>
              </Field>
              <Field>
                <Button
                  type={"submit"}
                  disabled={isPending || !ack || !isValid}
                  className={"w-full cursor-pointer"}
                >
                  {isPending ? "Đang đặt…" : "Đặt mật khẩu mới"}
                </Button>
                {success ? (
                  <div className={"text-center"}>
                    <Button
                      type={"button"}
                      variant={"link"}
                      onClick={() => router.push("/auth?mode=login")}
                    >
                      Đăng nhập với mật khẩu mới
                    </Button>
                  </div>
                ) : null}
              </Field>
            </FieldGroup>
          </form>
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
      <ResetPasswordPage />
    </Suspense>
  );
}

