"use client";

import { useEffect, useRef, useState } from "react";
import { ReactFlow, type Node, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const SAMPLE_NAMES = [
  "Nguyễn Văn Minh",
  "Trần Thị Hồng",
  "Nguyễn Văn Cường",
  "Lê Thị Lan",
  "Nguyễn Thanh Hà",
  "Nguyễn Văn Tuấn",
  "Nguyễn Minh Khôi",
];

// Marketing sample only: no real IDs, no API calls.
const NODES: Node[] = [
  {
    id: "0",
    position: { x: 40, y: 0 },
    data: { label: SAMPLE_NAMES[0] },
    draggable: false,
  },
  {
    id: "1",
    position: { x: 220, y: 0 },
    data: { label: SAMPLE_NAMES[1] },
    draggable: false,
  },
  {
    id: "2",
    position: { x: 40, y: 90 },
    data: { label: SAMPLE_NAMES[2] },
    draggable: false,
  },
  {
    id: "3",
    position: { x: 220, y: 90 },
    data: { label: SAMPLE_NAMES[3] },
    draggable: false,
  },
  {
    id: "4",
    position: { x: 40, y: 180 },
    data: { label: SAMPLE_NAMES[4] },
    draggable: false,
  },
  {
    id: "5",
    position: { x: 220, y: 180 },
    data: { label: SAMPLE_NAMES[5] },
    draggable: false,
  },
  {
    id: "6",
    position: { x: 130, y: 270 },
    data: { label: SAMPLE_NAMES[6] },
    draggable: false,
  },
];

const EDGES: Edge[] = [
  { id: "e0-2", source: "0", target: "2" },
  { id: "e1-2", source: "1", target: "2" },
  { id: "e2-4", source: "2", target: "4" },
  { id: "e3-4", source: "3", target: "4" },
  { id: "e2-5", source: "2", target: "5" },
  { id: "e3-5", source: "3", target: "5" },
  { id: "e4-6", source: "4", target: "6" },
  { id: "e5-6", source: "5", target: "6" },
];

export function LandingTree() {
  const ref = useRef<HTMLDivElement>(null);
  const [showFlow, setShowFlow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const raf = requestAnimationFrame(() => {
      if (el && el.clientWidth > 0 && el.clientHeight > 0) {
        setShowFlow(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={ref}
      className={"h-[13rem] w-full rounded-lg bg-muted sm:h-[17rem]"}
    >
      {showFlow ? (
        <>
          <div className={"hidden h-full sm:block"}>
            <ReactFlow
              nodes={NODES}
              edges={EDGES}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              preventScrolling={false}
            />
          </div>
          <div className={"grid grid-cols-2 gap-2 p-4 text-sm sm:hidden"}>
            {SAMPLE_NAMES.map((name) => (
              <div
                key={name}
                className={"rounded-md border bg-background px-2 py-1"}
              >
                {name}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className={"grid grid-cols-2 gap-2 p-4 text-sm sm:grid-cols-3"}>
          {SAMPLE_NAMES.map((name) => (
            <div
              key={name}
              className={"rounded-md border bg-background px-2 py-1"}
            >
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
