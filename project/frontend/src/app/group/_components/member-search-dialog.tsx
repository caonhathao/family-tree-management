"use client";

import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { searchMembersAction } from "@/modules/family/tree.actions";
import type { ITreeMember } from "@/types/tree.types";

export interface MemberSearchDialogProps {
  groupId: string;
  showHidden: boolean;
  open?: boolean;
  openState?: boolean;
  onOpenChange?: (open: boolean) => void;
  setOpenState?: (open: boolean) => void;
  defaultOpen?: boolean;
  onSelect: (memberId: string) => void;
}

export function MemberSearchDialog(props: MemberSearchDialogProps) {
  const { groupId, showHidden, onSelect } = props;

  const controlled = props.open !== undefined || props.openState !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(
    props.defaultOpen ?? true,
  );
  const openValue = controlled
    ? Boolean(props.open ?? props.openState)
    : internalOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (props.setOpenState) props.setOpenState(next);
      if (props.onOpenChange) props.onOpenChange(next);
      if (!controlled) setInternalOpen(next);
    },
    [controlled, props],
  );

  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<ITreeMember[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!openValue) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset dialog state on close
      setQuery("");
      setResults([]);
    }
  }, [openValue]);

  React.useEffect(() => {
    if (!openValue) return;
    const trimmed = query.trim();
    if (!trimmed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear search results when query is empty
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchMembersAction(groupId, trimmed);
        setResults(Array.isArray(res) ? res : []);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, groupId, openValue]);

  const visibleResults = React.useMemo(() => {
    if (showHidden) return results;
    return results.filter((m) => m.status !== "UNKNOWN");
  }, [results, showHidden]);

  const handleSelect = (memberId: string) => {
    onSelect(memberId);
    setOpen(false);
  };

  return (
    <Dialog open={openValue} onOpenChange={setOpen}>
      <DialogContent className={"sm:max-w-md gap-4"}>
        <DialogHeader>
          <DialogTitle>Tìm người trên cây</DialogTitle>
        </DialogHeader>
        <div className={"flex flex-col gap-3"}>
          <div className={"relative"}>
            <Search
              className={
                "absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
              }
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={"Nhập tên..."}
              className={"pl-8"}
              aria-label={"Tìm người trên cây"}
            />
          </div>
          {loading ? (
            <p className={"text-sm text-muted-foreground"}>Đang tải...</p>
          ) : null}
          <ul className={"flex flex-col gap-1 max-h-64 overflow-auto"}>
            {visibleResults.map((m) => (
              <li key={m.id}>
                <button
                  type={"button"}
                  className={
                    "w-full text-left px-2 py-1 rounded hover:bg-accent"
                  }
                  onClick={() => handleSelect(m.id)}
                >
                  <span>{m.fullName}</span>
                  {m.status === "UNKNOWN" ? (
                    <span className={"ml-2 text-xs text-amber-600"}>
                      Chưa rõ
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default MemberSearchDialog;
