"use client";

import React from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { EventCalendar } from "../event-calendar";
import { DayEventsDialog } from "../day-events-dialog";
import { FamilyEventsList } from "../family-events-list";

export interface EventsPageProps {
  groupId: string;
}

export function EventsPage({ groupId }: EventsPageProps) {
  const [selectedDay, setSelectedDay] = React.useState<Date | null>(null);
  const [openDayDialog, setOpenDayDialog] = React.useState<boolean>(false);

  return (
    <Provider store={store}>
      <div className={"flex flex-col gap-4 p-4"}>
        <p className={"sr-only"}>{groupId}</p>

        <div
          className={
            "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
          }
        >
          <div>
            <p className={"text-xs text-muted-foreground"}>
              Kho lưu trữ · Sự kiện
            </p>
            <h1 className={"text-lg font-semibold"}>Sự kiện</h1>
          </div>
          <EventCalendar
            groupId={groupId}
            onSelectDay={(date) => {
              setSelectedDay(date);
              setOpenDayDialog(true);
            }}
          />
        </div>

        <FamilyEventsList groupId={groupId} canManage={true} />

        {selectedDay ? (
          <DayEventsDialog
            groupId={groupId}
            canManage={true}
            date={selectedDay}
            openState={openDayDialog}
            setOpenState={setOpenDayDialog}
          />
        ) : null}
      </div>
    </Provider>
  );
}

export default EventsPage;
