"use client";
import { ShowHideButton } from "@/components/shared/show-hide-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IRegisterDto } from "@/modules/auth/auth.dto";
import { loginGoogleAction, registerAction } from "@/modules/auth/auth.actions";
import { RegisterSchema } from "@/modules/auth/auth.client-schemas";
import { Toaster } from "@/components/shared/toast";
import { ISuccessResponse } from "@/types/base.types";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { EnvConfig } from "@/lib/env/env-config.lib";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { ApiResponse } from "@/types/api.types";
import { cn } from "@/lib/utils";

interface SignupFormProps extends React.ComponentProps<"div"> {
  callback?: string;
}
export function SignupForm({ className, callback, ...props }: SignupFormProps) {
  const router = useRouter();

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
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

  const onSubmit = (values: IRegisterDto, e?: React.BaseSyntheticEvent) => {
    // console.log(values);
    e?.preventDefault();
    startTransition(async () => {
      const result:
        | ISuccessResponse
        | ApiResponse<ISuccessResponse, unknown>
        | undefined = await registerAction(values);
      if (result) {
        if (result.success == false && "errors" in result) {
          Toaster({
            title: "Đăng kí thất bại",
            description: result.message,
            type: "error",
            cancel: {
              label: "OK",
              onClick: () => {},
            },
          });
        } else if (result.success == true && "message" in result) {
          Toaster({
            title: "Đăng kí thành công",
            description: result.message,
            type: "success",
            cancel: {
              label: "OK",
              onClick: () => {},
            },
          });
          setTimeout(() => {
            window.location.href = callback || "/";
          }, 400);
        }
      }
    });
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-6 justify-center items-center",
        className,
      )}
      {...props}
    >
      {" "}
      <div className={"space-y-2 text-center md:text-left"}>
        <h1 className={"text-headline-lg text-on-surface font-semibold"}>
          Tạo tài khoản
        </h1>
        <p className={"text-body-md text-on-surface-variant"}>
          Nhập thông tin vào bên dưới để tạo tài khoản mới
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className={"w-full mt-2"}>
        <FieldGroup>
          <FieldGroup className={"flex flex-row gap-3"}>
            <Field>
              <Input
                id={"name"}
                type={"text"}
                placeholder={"Tên của bạn"}
                disabled={isPending}
                className={
                  "h-auto rounded-lg border-outline-variant bg-surface px-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                }
                {...register("fullName")}
              />
              {errors.fullName && (
                <span className={"text-xs text-red-500"}>
                  {errors.fullName.message}
                </span>
              )}
            </Field>
            <Field>
              <Input
                id={"email"}
                type={"email"}
                placeholder={"Email của bạn"}
                autoComplete={"email"}
                disabled={isPending}
                className={
                  "h-auto rounded-lg border-outline-variant bg-surface px-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                }
                {...register("email")}
              />
              {errors.email && (
                <span className={"text-xs text-red-500"}>
                  {errors.email.message}
                </span>
              )}
            </Field>
          </FieldGroup>
          <Field>
            <div className={"flex flex-row gap-1"}>
              <Input
                id={"password"}
                type={isPasswordVisible ? "text" : "password"}
                placeholder={"Mật khẩu của bạn"}
                autoComplete={"new-password"}
                disabled={isPending}
                className={
                  "h-auto rounded-l-lg border-outline-variant border-r-0 bg-surface px-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                }
                {...register("password")}
              />
              <ShowHideButton
                isPasswordVisible={isPasswordVisible}
                setIsPasswordVisible={setIsPasswordVisible}
                className={
                  "h-auto w-12 self-stretch rounded-l-none rounded-r-lg border-l-0"
                }
              />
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
            <Input
              id={"confirm-password"}
              type={"password"}
              placeholder={"Xác nhận mật khẩu"}
              autoComplete={"new-password"}
              disabled={isPending}
              className={
                "h-auto rounded-lg border-outline-variant bg-surface px-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
              }
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <span className={"text-xs text-red-500"}>
                {errors.confirmPassword.message}
              </span>
            ) : (
              <FieldDescription>Vui lòng nhập lại mật khẩu</FieldDescription>
            )}
          </Field>
          <Field>
            <div className={"space-y-3 pt-1"}>
              <Button
                type={"submit"}
                disabled={isPending}
                className={
                  "h-auto w-full rounded-lg bg-primary-container text-on-primary-container py-3 text-label-md hover:bg-primary hover:text-on-primary transition-all duration-300 shadow-[0_4px_20px_-2px_rgba(21,66,18,0.04)] hover:shadow-lg disabled:opacity-50"
                }
              >
                Tạo tài khoản
              </Button>
              <GoogleOAuthProvider
                clientId={EnvConfig.googleClientId}
                locale={"vi"}
              >
                <GoogleLogin
                  text={"continue_with"}
                  shape={"pill"}
                  onSuccess={(credentialResponse) => {
                    startTransition(async () => {
                      const res = await loginGoogleAction(
                        {
                          token: credentialResponse.credential!,
                        },
                        callback,
                      );
                      if (res && "errors" in res) {
                        Toaster({
                          title: "Đăng kí thất bại",
                          description: res.message,
                          type: "error",
                          cancel: {
                            label: "OK",
                            onClick: () => {},
                          },
                        });
                      }
                    });
                  }}
                  onError={() =>
                    Toaster({
                      title: "Đăng kí thất bại",
                      description: "Đăng nhập Google thất bại",
                      type: "error",
                      cancel: { label: "OK", onClick: () => {} },
                    })
                  }
                />
              </GoogleOAuthProvider>
            </div>
            <p
              className={
                "px-6 text-center pt-4 text-body-md text-on-surface-variant"
              }
            >
              Đã có tài khoản?{" "}
              <Button
                type={"button"}
                variant={"link"}
                className={
                  "h-auto p-0 text-label-md text-primary font-semibold hover:underline"
                }
                onClick={() =>
                  navigateTo({
                    router: router,
                    action: () =>
                      router.push(
                        callback
                          ? `/auth?mode=login&callbackUrl=${encodeURIComponent(callback)}`
                          : "/auth?mode=login",
                      ),
                  })
                }
              >
                Đăng nhập ngay
              </Button>
            </p>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
