"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/app/auth/components/login-form";
import { SignupForm } from "@/app/auth/components/signup-form";
import { useSearchParams } from "next/navigation";

const AuthContent = ({ hideGoogle = false }: { hideGoogle?: boolean }) => {
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode") || "login";
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const token = searchParams.get("token") || undefined;
  const isLogin = mode === "login";

  const backHref = callbackUrl;

  return (
    <AuthShell mode={isLogin ? "login" : "signup"} backHref={backHref}>
      {isLogin ? (
        <LoginForm
          callback={callbackUrl}
          token={token}
          hideGoogle={hideGoogle}
        />
      ) : (
        <SignupForm
          callback={callbackUrl}
          token={token}
          hideGoogle={hideGoogle}
        />
      )}
    </AuthShell>
  );
};

export default AuthContent;

