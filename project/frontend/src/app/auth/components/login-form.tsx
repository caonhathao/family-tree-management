"use client";

import { cn } from "@/lib/utils";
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
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ILoginBaseDto } from "@/modules/auth/auth.dto";
import { LoginSchema } from "@/modules/auth/auth.client-schemas";
import { loginBaseAction } from "@/modules/auth/auth.actions";
import { Toaster } from "@/components/shared/toast";
import { EnvConfig } from "@/lib/env/env-config.lib";
import { AuthBanner } from "@/components/auth/auth-banner";
import { Eye, EyeOff } from "lucide-react";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { loginGoogleAction } from "@/modules/auth/auth.actions";

interface LoginFormProps extends React.ComponentProps<"div"> {
  callback?: string;
  token?: string;
  /**
   * `true` khi chạy wireframe mock mode → ẩn nút Google (không có OAuth thật).
   * Prop này được server component (`src/app/auth/page.tsx`) tính và truyền
   * xuống, vì `EnvConfig.wireframeMocks` luôn `false` trong browser bundle.
   */
  hideGoogle?: boolean;
}

export function LoginForm({
  className,
  callback,
  token,
  hideGoogle = false,
  ...props
}: LoginFormProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ILoginBaseDto>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: ILoginBaseDto) => {
    setFormError(null);
    startTransition(async () => {
      try {
        const result = await loginBaseAction(values);
        if (result && (result as { success?: boolean }).success === false) {
          setFormError("Email hoặc mật khẩu không đúng");
          return;
        }
        if (result && (result as { success?: boolean }).success === true) {
          window.location.href = callback || "/";
        }
      } catch {
        setFormError("Email hoặc mật khẩu không đúng");
      }
    });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className={"border-0 shadow-none"}>
        <CardHeader>
          <CardTitle>Đăng nhập vào tài khoản</CardTitle>
          <CardDescription>
            Điền thông tin đăng nhập vào bên dưới để tiếp tục
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              {token ? (
                <AuthBanner tone={"info"}>
                  Đăng nhập xong bạn sẽ vào thẳng nhóm của người mời, không tạo
                  cây riêng.
                </AuthBanner>
              ) : null}
              {formError ? (
                <AuthBanner tone={"danger"}>{formError}</AuthBanner>
              ) : null}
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
              </Field>
              <Field>
                <Label htmlFor={"password"}>Mật khẩu</Label>
                <div className={"flex flex-row gap-1"}>
                  <Input
                    id={"password"}
                    type={isPasswordVisible ? "text" : "password"}
                    placeholder={"••••••••"}
                    autoComplete={"current-password"}
                    {...register("password")}
                  />
                  <Button
                    type={"button"}
                    variant={"outline"}
                    size={"icon"}
                    aria-label={"Hiện mật khẩu"}
                    onClick={() => setIsPasswordVisible((v) => !v)}
                  >
                    {isPasswordVisible ? (
                      <EyeOff className={"h-4 w-4"} />
                    ) : (
                      <Eye className={"h-4 w-4"} />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <span className={"text-xs text-red-500"}>
                    {errors.password.message}
                  </span>
                )}
                <div className={"flex items-center"}>
                  <a
                    href={"/auth/forgot-password"}
                    className={
                      "ml-auto inline-block text-sm underline-offset-4 hover:underline"
                    }
                  >
                    Quên mật khẩu?
                  </a>
                </div>
              </Field>
              <Field>
                <Button
                  type={"submit"}
                  disabled={isPending}
                  className={
                    "w-full cursor-pointer border border-primary/20 text-sm hover:shadow-md active:scale-[0.98] sm:text-base"
                  }
                >
                  {isPending ? "Đang đăng nhập" : "Đăng nhập"}
                </Button>

                {!hideGoogle && (
                  <GoogleOAuthProvider clientId={EnvConfig.googleClientId}>
                    <GoogleLogin
                      onSuccess={(credentialResponse) => {
                        startTransition(async () => {
                          const res = await loginGoogleAction(
                            { token: credentialResponse.credential! },
                            callback,
                          );
                          if (res && "errors" in res) {
                            Toaster({
                              title: "Đăng nhập thất bại",
                              description: res.message,
                              type: "error",
                              cancel: { label: "OK", onClick: () => {} },
                            });
                          }
                        });
                      }}
                      onError={() =>
                        Toaster({
                          title: "Đăng nhập thất bại",
                          description: "Đăng nhập Google thất bại",
                          type: "error",
                          cancel: { label: "OK", onClick: () => {} },
                        })
                      }
                    />
                  </GoogleOAuthProvider>
                )}

                <div className={"flex items-center gap-3"}>
                  <div className={"h-px flex-1 bg-[var(--border)]"} />
                  <span className={"text-xs text-muted-foreground"}>hoặc</span>
                  <div className={"h-px flex-1 bg-[var(--border)]"} />
                </div>

                <FieldDescription className={"text-center"}>
                  Chưa có tài khoản?
                  <Button
                    type={"button"}
                    variant={"link"}
                    className={"cursor-pointer p-1 text-sm sm:text-base"}
                    onClick={() =>
                      router.push(
                        callback
                          ? `/auth?mode=register&callbackUrl=${encodeURIComponent(callback)}${token ? `&token=${token}` : ""}`
                          : `/auth?mode=register${token ? `&token=${token}` : ""}`,
                      )
                    }
                  >
                    Đăng ký ngay
                  </Button>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

