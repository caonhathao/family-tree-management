"use client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { IResponseGroupFamiliesDto } from "@/modules/group-family/group-family.dto";
import logo from "../../../../../public/img/family-tree-logo.webp";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MdDashboard,
  MdAccountTree,
  MdGroup,
  MdAutoAwesome,
  MdTimeline,
  MdDescription,
  MdImage,
  MdMoreVert,
} from "react-icons/md";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

const navItems = [
  { label: "Tổng quan", icon: MdDashboard, match: "tong-quan" },
  { label: "Gia phả", icon: MdAccountTree, match: "group" },
  { label: "Thành viên", icon: MdGroup, match: "thanh-vien" },
  { label: "Kỷ niệm", icon: MdAutoAwesome, match: "ky-niem" },
  { label: "Dòng thời gian", icon: MdTimeline, match: "dong-thoi-gian" },
  { label: "Tài liệu", icon: MdDescription, match: "tai-lieu" },
  { label: "Ảnh", icon: MdImage, match: "anh" },
] as const;

const SidebarGroupClient = ({
  data,
}: {
  data: IResponseGroupFamiliesDto[];
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const groupId = searchParams.get("groupId");

  const currentGroup = useMemo(
    () => data.find((g) => g.id === groupId),
    [data, groupId],
  );

  const activeName = currentGroup?.name ?? "Nhà họ Cao";
  const firstChar = activeName.charAt(0).toUpperCase();

  return (
    <Sidebar
      collapsible={"icon"}
      className={"bg-surface border-r border-outline-variant/30"}
    >
      {/* Sidebar Header */}
      <SidebarHeader
        className={
          "flex flex-row items-center gap-2 px-6 bg-surface border-b border-outline-variant/30 h-14 w-full"
        }
      >
        <Image
          src={logo.src}
          width={32}
          height={32}
          alt={"logo"}
          className={"h-8 w-8 object-contain rounded-full shrink-0"}
        />
        <span
          className={
            "text-label-md font-bold text-primary group-data-[collapsible=icon]:hidden"
          }
        >
          MY FAMILY
        </span>
      </SidebarHeader>

      {/* Sidebar Content - feature nav */}
      <SidebarGroup className={"group-data-[collapsible=icon]:hidden"}>
        <SidebarContent
          className={"flex flex-col gap-2 py-6 px-4 overflow-y-auto"}
        >
          <SidebarMenu className={"flex flex-col gap-1"}>
            {navItems.map((item) => {
              const isActive = item.match === "group";
              return (
                <SidebarMenuButton
                  key={item.label}
                  className={cn(
                    "h-10 flex items-center gap-3 px-3 py-2 rounded-lg text-label-md transition-colors hover:cursor-pointer",
                    isActive
                      ? "bg-primary/5 text-primary font-bold"
                      : "text-on-surface-variant hover:bg-surface-container",
                  )}
                  onClick={() => {
                    if (item.match === "group" && groupId) {
                      router.push(`/group?groupId=${groupId}`);
                    }
                  }}
                >
                  <item.icon size={20} />
                  <span className={"flex-1"}>{item.label}</span>
                </SidebarMenuButton>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
      </SidebarGroup>

      {/* Sidebar Footer */}
      <SidebarFooter className={"p-4 border-t border-outline-variant/30"}>
        <div
          className={
            "flex items-center gap-3 group-data-[collapsible=icon]:justify-center"
          }
        >
          <div
            className={
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container text-label-md"
            }
          >
            {firstChar}
          </div>
          <div
            className={
              "flex flex-1 flex-col min-w-0 group-data-[collapsible=icon]:hidden"
            }
          >
            <span
              className={"text-label-md font-semibold text-on-surface truncate"}
            >
              {activeName}
            </span>
            <span className={"text-label-sm text-on-surface-variant"}>
              Quản trị viên
            </span>
          </div>
          <MdMoreVert
            size={20}
            className={
              "text-on-surface-variant group-data-[collapsible=icon]:hidden"
            }
          />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default SidebarGroupClient;
