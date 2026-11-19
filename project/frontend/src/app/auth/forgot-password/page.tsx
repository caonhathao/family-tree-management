"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IForgotPasswordDto } from "@/modules/auth/auth.dto";
import { ForgotPasswordSchema } from "@/modules/auth/auth.client-schemas";
import { forgotPasswordAction } from "@/modules/auth/auth.actions";
import { AuthShell } from "@/components/auth/auth-shell";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IForgotPasswordDto>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: IForgotPasswordDto) => {
    startTransition(async () => {
      await forgotPasswordAction(values);
      router.push(
        `/auth/forgot-password/sent?email=${encodeURIComponent(values.email)}`,
      );
    });
  };

  return (
    <AuthShell mode={"signup"} backHref={"/auth?mode=login"}>
      <Card className={"border-0 shadow-none"}>
        <CardHeader>
          <CardTitle>Quên mật khẩu</CardTitle>
          <CardDescription>
            Nhập email, ta sẽ gửi link đặt lại mật khẩu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <Label htmlFor={"email"}>Email</Label>
                <Input
                  id={"email"}
                  type={"email"}
                  placeholder={"Email của bạn"}
                  autoComplete={"email"}
                  {...register("email")}
                />
                {errors.email && (
                  <span className={"text-xs text-red-500"}>
                    {errors.email.message}
                  </span>
                )}
                <FieldDescription>
                  Không nhớ email? Liên hệ chủ nhóm để được giúp.
                </FieldDescription>
              </Field>
              <Field>
                <Button
                  type={"submit"}
                  disabled={isPending}
                  className={"w-full cursor-pointer"}
                >
                  {isPending ? "Đang gửi" : "Gửi link đặt lại mật khẩu"}
                </Button>
                <div className={"text-center"}>
                  <Button
                    type={"button"}
                    variant={"link"}
                    className={"cursor-pointer p-1 text-sm"}
                    onClick={() => router.push("/auth?mode=login")}
                  >
                    Về đăng nhập
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
}

