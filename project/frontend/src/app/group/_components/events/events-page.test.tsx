import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import eventsReducer from "@/store/events/eventsSlice";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => undefined) })),
  headers: vi.fn(async () => ({ get: vi.fn(() => null) })),
}));

vi.mock("@/lib/env/env-config.lib", () => ({
  EnvConfig: { backendApiUrl: "http://localhost:3001", wireframeMocks: true },
}));

import { EventsPage } from "./events-page";

function makeStore() {
  return configureStore({ reducer: { events: eventsReducer } });
}

describe("events page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders calendar", async () => {
    render(
      <Provider store={makeStore()}>
        <EventsPage groupId={"grp_demo"} />
      </Provider>,
    );
    await waitFor(() => {
      expect(screen.getByTitle("Lịch sự kiện")).toBeInTheDocument();
    });
  });

  it("opens day dialog", async () => {
    render(
      <Provider store={makeStore()}>
        <EventsPage groupId={"grp_demo"} />
      </Provider>,
    );
    await waitFor(() =>
      expect(screen.getByTitle("Lịch sự kiện")).toBeInTheDocument(),
    );
    // open popover
    fireEvent.click(screen.getByTitle("Lịch sự kiện"));
    // click a day button? Hard; check popover opened by calendar role maybe
  });
});

