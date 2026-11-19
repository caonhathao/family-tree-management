import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export type AuthBannerTone = "info" | "warn" | "danger";

export function AuthBanner({
  tone = "info",
  className,
  children,
}: {
  tone?: AuthBannerTone;
  className?: string;
  children: ReactNode;
}) {
  const toneClasses =
    tone === "info"
      ? "bg-muted border-[var(--border)]"
      : tone === "warn"
        ? "bg-[#fffbeb] border-amber-300"
        : "bg-[#fef2f2] border-red-300";

  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border-l-4 px-3 py-2 text-sm",
        toneClasses,
        className,
      )}
    >
      {children}
    </div>
  );
}

