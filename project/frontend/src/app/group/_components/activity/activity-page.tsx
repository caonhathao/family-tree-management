"use client";

import React from "react";
import { Search, RefreshCw } from "lucide-react";
import { ActivityList } from "./activity-list";
import { actionInTab } from "./activity-labels";
import { listActivityAction } from "@/modules/activity/activity.actions";
import type { IActivityDto } from "@/modules/activity/activity.dto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { History } from "lucide-react";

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
  const [search, setSearch] = React.useState("");
  const [activeTab, setActiveTab] = React.useState("all");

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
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
    setSearch("");
  };

  const matchesSearch = (item: IActivityDto) =>
    search.trim() === "" ||
    (item.actorName ?? "").toLowerCase().includes(search.trim().toLowerCase());

  const itemsForTab = (tab: string) =>
    items.filter(
      (item) => actionInTab(item.action, tab) && matchesSearch(item),
    );

  const skeletons = (
    <div className={"flex flex-col gap-2"}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className={"h-16 w-full"} />
      ))}
    </div>
  );

  const emptyState = (
    <Empty>
      <EmptyMedia>
        <History className={"size-6"} aria-hidden={"true"} />
      </EmptyMedia>
      <EmptyTitle>Chưa có hoạt động nào</EmptyTitle>
      <EmptyDescription>
        Các thay đổi trong nhóm sẽ xuất hiện tại đây.
      </EmptyDescription>
      <EmptyContent>
        <Button
          size={"sm"}
          variant={"outline"}
          onClick={() => void fetchPage(null, false)}
        >
          Làm mới
        </Button>
      </EmptyContent>
    </Empty>
  );

  return (
    <div className={"flex flex-col gap-4 p-4"}>
      <p className={"sr-only"}>{groupId}</p>

      <div
        className={
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        <div>
          <p className={"text-xs text-muted-foreground"}>
            Quản trị · Nhà họ Nguyễn – Trần
          </p>
          <h1 className={"text-lg font-semibold"}>Lịch sử thay đổi</h1>
        </div>
        <div className={"flex gap-2"}>
          <Button
            type={"button"}
            size={"sm"}
            variant={"outline"}
            onClick={() => void fetchPage(null, false)}
          >
            <RefreshCw className={"size-4"} />
            Làm mới
          </Button>
          <Button type={"button"} size={"sm"} variant={"default"} disabled>
            Xuất lịch sử
          </Button>
        </div>
      </div>

      <div className={"flex flex-col gap-2 rounded-md border p-3"}>
        <div
          className={
            "flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center"
          }
        >
          <div className={"relative"}>
            <Search
              className={
                "pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              }
              aria-hidden={"true"}
            />
            <Input
              type={"search"}
              placeholder={"Tìm theo tên người thực hiện…"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={"pl-8 md:w-64"}
              aria-label={"Tìm kiếm"}
            />
          </div>
          <select
            data-testid={"filter-action"}
            aria-label={"Hành động"}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className={"rounded-md border bg-background px-2 py-1 text-sm"}
          >
            <option value={""}>Tất cả hành động</option>
            {ACTIVITY_ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select
            data-testid={"filter-target"}
            aria-label={"Đối tượng"}
            value={targetTypeFilter}
            onChange={(e) => setTargetTypeFilter(e.target.value)}
            className={"rounded-md border bg-background px-2 py-1 text-sm"}
          >
            <option value={""}>Tất cả đối tượng</option>
            {ACTIVITY_TARGETS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            data-testid={"filter-from"}
            aria-label={"Từ ngày"}
            type={"date"}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className={"rounded-md border bg-background px-2 py-1 text-sm"}
          />
          <input
            data-testid={"filter-to"}
            aria-label={"Đến ngày"}
            type={"date"}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className={"rounded-md border bg-background px-2 py-1 text-sm"}
          />
          <Button
            type={"button"}
            data-testid={"apply-filter"}
            size={"sm"}
            onClick={handleApply}
          >
            Áp dụng
          </Button>
          <Button
            type={"button"}
            size={"sm"}
            variant={"ghost"}
            onClick={handleReset}
          >
            Đặt lại
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className={"w-full"}>
        <TabsList>
          <TabsTrigger value={"all"}>Tất cả</TabsTrigger>
          <TabsTrigger value={"tree"}>Dữ liệu cây</TabsTrigger>
          <TabsTrigger value={"media"}>Ảnh & sự kiện</TabsTrigger>
        </TabsList>

        {(["all", "tree", "media"] as const).map((tab) => (
          <TabsContent key={tab} value={tab}>
            {loading && items.length === 0 ? (
              skeletons
            ) : itemsForTab(tab).length === 0 ? (
              emptyState
            ) : (
              <ActivityList items={itemsForTab(tab)} />
            )}
          </TabsContent>
        ))}
      </Tabs>

      {nextCursor ? (
        <Button
          type={"button"}
          data-testid={"load-more"}
          variant={"outline"}
          size={"sm"}
          className={"w-full"}
          onClick={handleLoadMore}
          disabled={loading}
        >
          Tải thêm
        </Button>
      ) : null}
    </div>
  );
}

export default ActivityPage;
