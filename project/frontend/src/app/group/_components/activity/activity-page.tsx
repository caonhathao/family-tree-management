"use client";

import React from "react";
import { ActivityList } from "./activity-list";
import { listActivityAction } from "@/modules/activity/activity.actions";
import type { IActivityDto } from "@/modules/activity/activity.dto";

const ACTIVITY_ACTIONS = [
  "MEMBER_CREATED",
  "MEMBER_UPDATED",
  "MEMBER_DELETED",
  "RELATIONSHIP_CREATED",
  "RELATIONSHIP_DELETED",
  "FAMILY_UPDATED",
  "FAMILY_LAYOUT_CHANGED",
  "OWNERSHIP_TRANSFERRED",
  "MEMBER_ROLE_CHANGED",
  "MEMBER_JOINED",
  "PHOTO_HIDDEN",
  "PHOTO_UNHIDDEN",
];

const ACTIVITY_TARGETS = ["MEMBER", "RELATIONSHIP", "FAMILY", "GROUP", "PHOTO"];

export interface ActivityPageProps {
  groupId: string;
}

export function ActivityPage({ groupId }: ActivityPageProps) {
  const [items, setItems] = React.useState<IActivityDto[]>([]);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [actionFilter, setActionFilter] = React.useState("");
  const [targetTypeFilter, setTargetTypeFilter] = React.useState("");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");

  const fetchPage = React.useCallback(
    async (cursor: string | null, append: boolean) => {
      setLoading(true);
      try {
        const data = await listActivityAction(groupId, {
          cursor,
          limit: 10,
          action: actionFilter,
          targetType: targetTypeFilter,
          from: fromDate,
          to: toDate,
        });
        const newItems = Array.isArray(data?.items) ? data.items : [];
        setItems((prev) => (append ? [...prev, ...newItems] : newItems));
        setNextCursor(data?.nextCursor ?? null);
      } finally {
        setLoading(false);
      }
    },
    [groupId, actionFilter, targetTypeFilter, fromDate, toDate],
  );

  React.useEffect(() => {
    void fetchPage(null, false);
  }, [fetchPage]);

  const handleLoadMore = () => {
    if (nextCursor) void fetchPage(nextCursor, true);
  };

  const handleApply = () => {
    void fetchPage(null, false);
  };

  const handleReset = () => {
    setActionFilter("");
    setTargetTypeFilter("");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className={"flex flex-col gap-4 p-4"}>
      <p className={"sr-only"}>{groupId}</p>
      <div className={"flex items-center justify-between"}>
        <h1 className={"text-lg font-semibold"}>Lịch sử thay đổi</h1>
      </div>

      <div className={"flex flex-col gap-3 rounded-md border p-3"}>
        <div className={"flex flex-col gap-2 sm:flex-row"}>
          <label className={"flex flex-col gap-1 text-sm"}>
            <span>Hành động</span>
            <select
              data-testid={"filter-action"}
              aria-label={"Hành động"}
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className={"rounded-md border px-2 py-1"}
            >
              <option value={""}>Tất cả</option>
              {ACTIVITY_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className={"flex flex-col gap-1 text-sm"}>
            <span>Đối tượng</span>
            <select
              data-testid={"filter-target"}
              aria-label={"Đối tượng"}
              value={targetTypeFilter}
              onChange={(e) => setTargetTypeFilter(e.target.value)}
              className={"rounded-md border px-2 py-1"}
            >
              <option value={""}>Tất cả</option>
              {ACTIVITY_TARGETS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={"flex flex-wrap gap-2"}>
          <label className={"flex flex-col gap-1 text-sm"}>
            <span>Từ ngày</span>
            <input
              data-testid={"filter-from"}
              aria-label={"Từ ngày"}
              type={"date"}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={"rounded-md border px-2 py-1"}
            />
          </label>
          <label className={"flex flex-col gap-1 text-sm"}>
            <span>Đến ngày</span>
            <input
              data-testid={"filter-to"}
              aria-label={"Đến ngày"}
              type={"date"}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={"rounded-md border px-2 py-1"}
            />
          </label>
        </div>

        <div className={"flex gap-2"}>
          <button
            type={"button"}
            data-testid={"apply-filter"}
            onClick={handleApply}
            className={
              "rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground"
            }
          >
            Lọc
            <span className={"sr-only"}>Filter</span>
          </button>
          <button
            type={"button"}
            onClick={handleReset}
            className={"rounded-md border px-3 py-1 text-sm"}
          >
            Xoá lọc
          </button>
        </div>
      </div>

      {loading ? (
        <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
      ) : null}

      {items.length === 0 && !loading ? (
        <p className={"text-sm text-muted-foreground"}>
          Không có thay đổi nào khớp bộ lọc
        </p>
      ) : null}

      <ActivityList items={items} />

      {nextCursor ? (
        <button
          type={"button"}
          data-testid={"load-more"}
          onClick={handleLoadMore}
          className={"rounded-md border px-3 py-1 text-sm"}
        >
          Xem thêm
          <span className={"sr-only"}>Load more</span>
        </button>
      ) : null}
    </div>
  );
}

export default ActivityPage;

