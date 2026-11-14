"use client";

import { useEffect, useCallback } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import {
  treeLoaded,
  layoutMoved,
  saveStarted,
} from "@/store/family/familySlice";
import { selectBuildTree, selectRole } from "@/store/family/familySelectors";
import type { ITreeData } from "@/types/tree.types";

export interface TreeProviderProps {
  tree: ITreeData;
  children?: React.ReactNode;
}

export function TreeProvider({ tree, children }: TreeProviderProps) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (tree) dispatch(treeLoaded(tree));
  }, [dispatch, tree]);

  const built = useSelector((state: RootState) => selectBuildTree(state));
  const role = useSelector((state: RootState) => selectRole(state));

  const nodesDraggable = role !== "VIEWER";

  const onNodeDragStop = useCallback(
    (
      _event: unknown,
      node: { id: string; position: { x: number; y: number } },
    ) => {
      dispatch(layoutMoved(node.id, node.position.x, node.position.y));
    },
    [dispatch],
  );

  return (
    <div className={"relative h-full w-full"}>
      {role !== "VIEWER" ? (
        <div className={"absolute top-2 left-2 z-50 flex gap-2"}>
          <button type={"button"} onClick={() => dispatch(saveStarted())}>
            Lưu
          </button>
          <button type={"button"} onClick={() => dispatch(saveStarted())}>
            Sắp xếp
          </button>
        </div>
      ) : null}
      <ReactFlowProvider>
        <ReactFlow
          nodes={built.nodes as never}
          edges={built.edges as never}
          nodesDraggable={nodesDraggable}
          onNodeDragStop={onNodeDragStop as never}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} />
          <Controls />
        </ReactFlow>
      </ReactFlowProvider>
      {children}
    </div>
  );
}

export default TreeProvider;
