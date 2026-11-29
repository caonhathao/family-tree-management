"use client";

import React from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { EventCalendar } from "../event-calendar";
import { DayEventsDialog } from "../day-events-dialog";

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
        <div className={"flex items-center justify-between"}>
          <h1 className={"text-lg font-semibold"}>Sự kiện</h1>
          <EventCalendar
            groupId={groupId}
            onSelectDay={(date) => {
              setSelectedDay(date);
              setOpenDayDialog(true);
            }}
          />
        </div>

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

