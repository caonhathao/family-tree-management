"use client";
import Image from "next/image";
import logo from "../../../../public/img/family-tree-logo.webp";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export const navItems = [
  { label: "Trang chủ", href: "/", match: "/" },
  { label: "Gia phả", href: "/group", match: "/group" },
  { label: "Thành viên", href: "#", match: "thanh-vien" },
  { label: "Kỷ niệm", href: "#", match: "ky-niem" },
  { label: "Dòng thời gian", href: "#", match: "dong-thoi-gian" },
] as const;

export const Navigation = () => {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className={"flex items-center gap-3"}>
      <button
        type={"button"}
        className={"flex items-center gap-2 hover:cursor-pointer"}
        onClick={() => router.push("/")}
        aria-label={"Trang chủ"}
      >
        <div
          className={
            "relative h-10 w-10 overflow-hidden rounded-full border border-outline-variant/50"
          }
        >
          <Image
            src={logo}
            fill
            sizes={"40px"}
            alt={"logo"}
            className={"object-cover object-center"}
          />
        </div>
        <span className={"text-headline-md font-bold text-primary"}>
          MY FAMILY
        </span>
      </button>

      {/* desktop nav */}
      <nav
        className={"hidden md:flex items-center gap-8 ml-10"}
        aria-label={"navigate menu"}
      >
        {navItems.map((item) => {
          const isActive =
            item.match === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.match);
          return (
            <button
              key={item.label}
              type={"button"}
              onClick={() => item.href !== "#" && router.push(item.href)}
              className={cn(
                "text-label-md hover:cursor-pointer transition-colors",
                isActive
                  ? cn("text-primary font-bold border-b-2 border-primary pb-1")
                  : cn(
                      "text-on-surface-variant hover:text-primary",
                      item.href === "#" && "cursor-not-allowed opacity-60",
                    ),
              )}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

