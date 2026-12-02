import React from "react";
import { format, parseISO } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { IActivityDto } from "@/modules/activity/activity.dto";
import { actionLabel, actionBadgeVariant } from "./activity-labels";

export interface ActivityListProps {
  items: IActivityDto[];
}

export function ActivityList({ items }: ActivityListProps) {
  return (
    <ul
      data-testid={"activity-list"}
      className={"flex flex-col gap-1"}
      aria-label={"Danh sách hoạt động"}
    >
      {items.map((item) => (
        <li
          key={item.id}
          data-testid={"activity-item"}
          className={
            "flex items-start gap-3 rounded-md border bg-card p-3 text-sm"
          }
        >
          <Avatar size={"sm"}>
            <AvatarFallback>
              {(item.actorName || "?").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className={"flex min-w-0 flex-1 flex-col gap-1"}>
            <div className={"flex flex-wrap items-center gap-2"}>
              <span className={"font-medium"}>{item.actorName}</span>
              <Badge variant={actionBadgeVariant(item.action)}>
                {actionLabel(item.action)}
              </Badge>
            </div>
            <div className={"text-muted-foreground"}>
              {item.targetLabel || item.content || item.targetType}
            </div>
          </div>
          <time className={"shrink-0 text-xs text-muted-foreground"}>
            {formatSafe(item.createdAt)}
          </time>
        </li>
      ))}
    </ul>
  );
}

function formatSafe(value: string): string {
  try {
    return format(parseISO(value), "HH:mm");
  } catch {
    return value;
  }
}

export default ActivityList;
