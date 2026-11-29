"use client";
import { usePathname, useRouter } from "next/navigation";
import {
  MdHome,
  MdAccountTree,
  MdGroup,
  MdPhotoLibrary,
  MdMoreHoriz,
} from "react-icons/md";
import { cn } from "@/lib/utils";

const items = [
  { label: "Trang chủ", icon: MdHome, href: "/", match: "/" },
  { label: "Gia phả", icon: MdAccountTree, href: "/group", match: "/group" },
  { label: "Thành viên", icon: MdGroup, href: "#", match: "thanh-vien" },
  { label: "Kỷ niệm", icon: MdPhotoLibrary, href: "#", match: "ky-niem" },
  { label: "Thêm", icon: MdMoreHoriz, href: "#", match: "them" },
] as const;

export const BottomNavBar = () => {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <nav
      className={
        "md:hidden fixed bottom-0 z-50 border-t border-outline-variant bg-surface shadow-lg w-full flex justify-around px-2 py-3 rounded-t-xl"
      }
      aria-label={"mobile bottom navigation"}
    >
      {items.map((item) => {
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
              "flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 text-label-sm transition-colors",
              isActive
                ? "text-primary"
                : cn(
                    "text-on-surface-variant",
                    item.href === "#" && "opacity-60",
                  ),
            )}
          >
            <item.icon size={24} className={isActive ? "fill-current" : ""} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
};

