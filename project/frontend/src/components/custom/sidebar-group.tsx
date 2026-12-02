"use client";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { dataProps } from "@/types/base.types";
import type { ElementType } from "react";
import { useRouter, usePathname } from "next/navigation";

interface SidebarGroupItem {
  icon: ElementType;
  title: string;
  url: string;
  badge?: number | string;
}

interface SidebarGroupData {
  title: string;
  content: SidebarGroupItem[];
}

export const SidebarGroupContent = ({
  data,
}: {
  data: dataProps | dataProps[];
}) => {
  const router = useRouter();
  const pathname = usePathname();

  if (!data) return null;

  const groups: SidebarGroupData[] = (
    Array.isArray(data) ? data : [data]
  ) as SidebarGroupData[];

  return (
    <>
      {groups.map((group, groupIndex) => (
        <SidebarGroup key={groupIndex}>
          <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
          <SidebarMenu>
            {group.content.map((item, index) => {
              const isActive =
                pathname === item.url || pathname?.startsWith(`${item.url}/`);
              return (
                <SidebarMenuButton
                  key={index}
                  isActive={isActive}
                  className={"hover:cursor-pointer"}
                  onClick={() => router.push(item.url)}
                >
                  <item.icon />
                  <span>{item.title}</span>
                  {item.badge !== undefined && item.badge !== null ? (
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuButton>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  );
};
