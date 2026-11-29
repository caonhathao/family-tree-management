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
import { useState, useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IRegisterDto } from "@/modules/auth/auth.dto";
import { RegisterSchema } from "@/modules/auth/auth.client-schemas";
import { registerAction } from "@/modules/auth/auth.actions";
import { getInviteGroupInfoAction } from "@/modules/group-family/group-family.actions";
import { Toaster } from "@/components/shared/toast";
import { EnvConfig } from "@/lib/env/env-config.lib";
import { AuthBanner } from "@/components/auth/auth-banner";
import { Eye, EyeOff } from "lucide-react";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { loginGoogleAction } from "@/modules/auth/auth.actions";
import Link from "next/link";

interface SignupFormProps extends React.ComponentProps<"div"> {
  callback?: string;
  token?: string;
  /**
   * `true` khi chạy wireframe mock mode → ẩn nút Google (không có OAuth thật).
   * Prop này được server component (`src/app/auth/page.tsx`) tính và truyền
   * xuống, vì `EnvConfig.wireframeMocks` luôn `false` trong browser bundle.
   */
  hideGoogle?: boolean;
}

export function SignupForm({
  className,
  callback,
  token,
  hideGoogle = false,
  ...props
}: SignupFormProps) {
  const router = useRouter();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [expired, setExpired] = useState(false);
  const [success, setSuccess] = useState(false);
  const [groupName, setGroupName] = useState<string | null>(null);
  const [joinedGroupId, setJoinedGroupId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<IRegisterDto>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = (await getInviteGroupInfoAction(token)) as
          | { groupName?: string; name?: string }
          | null
          | undefined;
        const name = res?.groupName ?? res?.name;
        if (!cancelled && name) {
          setGroupName(name);
        }
      } catch {
        // keep generic copy
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const submitLabel = token ? "Tạo tài khoản và tham gia" : "Tạo tài khoản";

  const onSubmit = (values: IRegisterDto) => {
    if (expired) return;
    startTransition(async () => {
      try {
        const result = await registerAction(values, token);
        const r = result as
          | {
              success?: boolean;
              code?: number;
              message?: string;
              groupId?: string;
              errors?: Record<string, string[]>;
            }
          | undefined;
        if (!r || r.success === false) {
          const errs = r?.errors || {};
          if (
            errs.token?.some((e) => e === "INVITE_EXPIRED") ||
            r?.code === 404
          ) {
            setExpired(true);
            return;
          }
          if (errs.email?.length) {
            setError("email", { message: errs.email[0] });
          }
          if (errs.password?.length) {
            setError("password", { message: errs.password[0] });
          }
          Toaster({
            title: "Đăng ký thất bại",
            description: r?.message || "Đăng ký thất bại",
            type: "error",
            cancel: { label: "OK", onClick: () => {} },
          });
          return;
        }
        if (r.success === true) {
          if (token) {
            setJoinedGroupId(r.groupId ?? null);
            Toaster({
              title: "Đã vào nhóm",
              description: `Bạn là Người xem trong nhóm “${groupName ?? "của người mời"}”.`,
              type: "success",
              cancel: { label: "OK", onClick: () => {} },
            });
          } else {
            Toaster({
              title: "Đã tạo tài khoản",
              description: "Tiếp theo, tạo cây gia phả của riêng bạn.",
              type: "success",
              cancel: { label: "OK", onClick: () => {} },
            });
          }
          setSuccess(true);
        }
      } catch (e) {
        const err = e as {
          statusCode?: number;
          errors?: Record<string, string[]>;
          message?: string;
        };
        if (
          err?.statusCode === 404 ||
          err?.errors?.token?.includes("INVITE_EXPIRED")
        ) {
          setExpired(true);
          return;
        }
        Toaster({
          title: "Đăng ký thất bại",
          description: err?.message || "Đăng ký thất bại",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
      }
    });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className={"border-0 shadow-none"}>
        <CardHeader>
          <CardTitle>Tạo tài khoản mới</CardTitle>
          <CardDescription>Bắt đầu với một tài khoản Gia phả</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              {token ? (
                <AuthBanner tone={"info"}>
                  {groupName
                    ? `Sau khi tạo tài khoản, bạn sẽ vào thẳng nhóm “${groupName}” với quyền Người xem.`
                    : "Sau khi tạo tài khoản, bạn sẽ vào thẳng nhóm của người mời với quyền Người xem."}
                </AuthBanner>
              ) : null}
              {expired ? (
                <AuthBanner tone={"danger"}>
                  Link mời không còn hiệu lực
                </AuthBanner>
              ) : null}
              <Field>
                <Label htmlFor={"name"}>Họ và tên</Label>
                <Input
                  id={"name"}
                  type={"text"}
                  placeholder={"Nguyễn Văn A"}
                  disabled={isPending || expired}
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <span className={"text-xs text-red-500"}>
                    {errors.fullName.message}
                  </span>
                )}
              </Field>
              <Field>
                <Label htmlFor={"email"}>Email</Label>
                <Input
                  id={"email"}
                  type={"email"}
                  placeholder={"Email của bạn"}
                  autoComplete={"email"}
                  disabled={isPending || expired}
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
                    placeholder={"Mật khẩu của bạn"}
                    autoComplete={"new-password"}
                    disabled={isPending || expired}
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
                {errors.password ? (
                  <span className={"text-xs text-red-500"}>
                    {errors.password.message}
                  </span>
                ) : (
                  <FieldDescription>
                    Mật khẩu phải có ít nhất 8 kí tự.
                  </FieldDescription>
                )}
              </Field>
              <Field>
                <Label htmlFor={"confirm-password"}>Xác nhận mật khẩu</Label>
                <Input
                  id={"confirm-password"}
                  type={"password"}
                  placeholder={"Xác nhận mật khẩu"}
                  autoComplete={"new-password"}
                  disabled={isPending || expired}
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <span className={"text-xs text-red-500"}>
                    {errors.confirmPassword.message}
                  </span>
                )}
              </Field>
              <Field>
                <Button
                  type={"submit"}
                  disabled={isPending || expired}
                  className={
                    "w-full cursor-pointer border border-primary/20 text-sm hover:shadow-md active:scale-[0.98] sm:text-base"
                  }
                >
                  {isPending ? "Đang tạo tài khoản" : submitLabel}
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
                              title: "Đăng ký thất bại",
                              description: res.message,
                              type: "error",
                              cancel: { label: "OK", onClick: () => {} },
                            });
                          }
                        });
                      }}
                      onError={() =>
                        Toaster({
                          title: "Đăng ký thất bại",
                          description: "Đăng nhập Google thất bại",
                          type: "error",
                          cancel: { label: "OK", onClick: () => {} },
                        })
                      }
                    />
                  </GoogleOAuthProvider>
                )}

                {success ? (
                  <FieldDescription className={"text-center"}>
                    <Link
                      href={
                        token
                          ? joinedGroupId
                            ? `/group?groupId=${joinedGroupId}`
                            : "/group"
                          : "/invite"
                      }
                      className={"underline"}
                    >
                      {token ? "Vào cây gia phả của nhóm" : "Tạo cây gia phả"}
                    </Link>
                  </FieldDescription>
                ) : null}

                <FieldDescription className={"px-6 text-center"}>
                  Đã có tài khoản?
                  <Button
                    type={"button"}
                    variant={"link"}
                    className={"cursor-pointer p-1 text-sm sm:text-base"}
                    onClick={() =>
                      router.push(
                        callback
                          ? `/auth?mode=login&callbackUrl=${encodeURIComponent(callback)}${token ? `&token=${token}` : ""}`
                          : `/auth?mode=login${token ? `&token=${token}` : ""}`,
                      )
                    }
                  >
                    Đăng nhập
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

