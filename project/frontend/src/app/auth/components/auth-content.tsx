"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/app/auth/components/login-form";
import { SignupForm } from "@/app/auth/components/signup-form";
import { useSearchParams } from "next/navigation";

const AuthContent = () => {
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode") || "login";
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const token = searchParams.get("token") || undefined;
  const isLogin = mode === "login";

  const backHref = callbackUrl === "/" ? "/" : callbackUrl;

  return (
    <AuthShell mode={isLogin ? "login" : "signup"} backHref={backHref}>
      {isLogin ? (
        <LoginForm callback={callbackUrl} token={token} />
      ) : (
        <SignupForm callback={callbackUrl} token={token} />
      )}
    </AuthShell>
  );
};

export default AuthContent;
