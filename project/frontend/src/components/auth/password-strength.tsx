"use client";

import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  value: string;
}

const LABELS = ["Rất yếu", "Yếu", "Trung bình", "Mạnh", "Rất mạnh"];

const scorePassword = (value: string): number => {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  const hasLower = /[a-z]/.test(value);
  const hasUpper = /[A-Z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasSpecial = /[^A-Za-z0-9]/.test(value);
  const diversity = [hasLower, hasUpper, hasNumber, hasSpecial].filter(
    Boolean,
  ).length;
  if (diversity >= 2) score += 1;
  if (diversity >= 3) score += 1;
  return Math.min(4, score);
};

export function PasswordStrength({ value }: PasswordStrengthProps) {
  const score = scorePassword(value);
  const label = LABELS[score];

  return (
    <div
      className={"password-meter flex gap-1"}
      role={"meter"}
      aria-valuemin={0}
      aria-valuemax={4}
      aria-valuenow={score}
      aria-label={`Độ mạnh mật khẩu: ${label}`}
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <i
          key={index}
          data-on={index < score ? "true" : "false"}
          className={cn(
            "h-1 flex-1 rounded-full",
            index < score ? "bg-primary" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}

export default PasswordStrength;
