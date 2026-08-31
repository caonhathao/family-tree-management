"use client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ShowHideButton } from "@/components/shared/show-hide-button";
import { loginBaseAction } from "@/modules/auth/auth.actions";
import { ILoginBaseDto } from "@/modules/auth/auth.dto";
import { LoginSchema } from "@/modules/auth/auth.client-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Toaster } from "@/components/shared/toast";
import { LoaderModule } from "@/components/shared/loader-module";
import { IErrorResponse, ISuccessResponse } from "@/types/base.types";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { loginGoogleAction } from "@/modules/auth/auth.actions";
import { EnvConfig } from "@/lib/env/env-config.lib";
interface LoginFormProps extends React.ComponentProps<"div"> {
  callback?: string;
}
export function LoginForm({ className, callback, ...props }: LoginFormProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ILoginBaseDto>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: ILoginBaseDto, e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();

    startTransition(async () => {
      const result: ISuccessResponse | IErrorResponse | undefined =
        await loginBaseAction(values);
      console.log(result);

      if (result) {
        if (result.success == false) {
          Toaster({
            title: "Đăng nhập thất bại",
            description: result.message,
            type: "error",
            cancel: {
              label: "OK",
              onClick: () => {},
            },
          });
        } else if (result.success == true && "message" in result) {
          Toaster({
            title: "Đăng nhập thành công",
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
      <div className={"space-y-2 text-center md:text-left"}>
        <h1 className={"text-headline-lg text-on-surface font-semibold"}>
          Đăng nhập vào tài khoản
        </h1>
        <p className={"text-body-md text-on-surface-variant"}>
          Điền thông tin đăng nhập vào bên dưới để tiếp tục
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className={"w-full mt-2"}>
        <FieldGroup>
          <Field>
            <Input
              id={"email"}
              type={"email"}
              placeholder={"Email của bạn"}
              autoComplete={"email"}
              required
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
          <Field>
            <div className={"flex flex-row gap-1"}>
              <Input
                id={"password"}
                type={isPasswordVisible ? "text" : "password"}
                placeholder={"Mật khẩu của bạn"}
                required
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
            {errors.password && (
              <span className={"text-xs text-red-500"}>
                {errors.password.message}
              </span>
            )}
            <div className={"flex items-center"}>
              <a
                href={"#"}
                className={
                  "ml-auto inline-block text-label-md text-on-surface hover:text-primary transition-colors"
                }
              >
                Quên mật khẩu?
              </a>
            </div>
          </Field>
          <Field>
            <div className={"space-y-3 pt-1"}>
              <Button
                type={"submit"}
                disabled={isPending}
                className={`h-auto w-full rounded-lg bg-primary-container text-on-primary py-3 text-label-md hover:bg-primary hover:text-on-primary transition-all duration-300 shadow-[0_4px_20px_-2px_rgba(21,66,18,0.04)] hover:shadow-lg ${isPending ? "disabled:opacity-50" : ""}`}
              >
                {isPending ? (
                  <>
                    <LoaderModule scale={0.4} className={"w-1 h-1"} /> Đang đăng
                    nhập
                  </>
                ) : (
                  "Đăng nhập"
                )}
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
                          title: "Đăng nhập thất bại",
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
                      title: "Đăng nhập thất bại",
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
                "text-center pt-4 text-body-md text-on-surface-variant"
              }
            >
              Không có tài khoản?{" "}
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
                          ? `/auth?mode=register&callbackUrl=${encodeURIComponent(callback)}`
                          : "/auth?mode=register",
                      ),
                  })
                }
              >
                Đăng kí ngay
              </Button>
            </p>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
