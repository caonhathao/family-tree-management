import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingHeader() {
  return (
    <header
      className={
        "sticky top-0 z-50 w-full border-b border-[var(--border)] bg-background/80 backdrop-blur"
      }
    >
      <div
        className={
          "mx-auto flex h-16 max-w-6xl items-center justify-between px-4"
        }
      >
        <Link href={"/"} className={"text-lg font-bold"}>
          Gia phả
        </Link>
        <div className={"flex items-center gap-2"}>
          <Button variant={"outline"} size={"sm"} asChild>
            <Link href={"/auth?mode=login"}>Đăng nhập</Link>
          </Button>
          <Button size={"sm"} asChild>
            <Link href={"/auth?mode=register"}>Đăng ký</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

