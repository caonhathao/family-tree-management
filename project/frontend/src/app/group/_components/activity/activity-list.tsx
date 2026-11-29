import React from "react";
import type { IActivityDto } from "@/modules/activity/activity.dto";

export interface ActivityListProps {
  items: IActivityDto[];
}

export function ActivityList({ items }: ActivityListProps) {
  return (
    <ul
      data-testid={"activity-list"}
      className={"flex flex-col gap-2"}
      aria-label={"Danh sách hoạt động"}
    >
      {items.map((item) => (
        <li
          key={item.id}
          data-testid={"activity-item"}
          className={"rounded-md border p-3 text-sm"}
        >
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"font-medium"}>{item.actorName}</span>
            <time className={"text-xs text-muted-foreground"}>
              {item.createdAt}
            </time>
          </div>
          <div className={"mt-1 flex flex-wrap items-center gap-2"}>
            <span className={"font-mono text-xs"}>{item.action}</span>
            <span className={"text-xs text-muted-foreground"}>
              {item.target ?? item.targetType}
            </span>
            <span>{item.targetLabel}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default ActivityList;

