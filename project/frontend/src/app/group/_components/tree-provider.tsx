"use client";

import { useEffect, useCallback, useState, useMemo } from "react";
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
import { treeLoaded, layoutMoved } from "@/store/family/familySlice";
import { selectBuildTree, selectRole } from "@/store/family/familySelectors";
import type { ITreeData } from "@/types/tree.types";
import { FamilyMemberNode } from "./react-flow/family-member-node";

export interface TreeProviderProps {
  tree: ITreeData;
  children?: React.ReactNode;
}

export function TreeProvider({ tree, children }: TreeProviderProps) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (tree) dispatch(treeLoaded(tree));
  }, [dispatch, tree]);

  const [showHidden, setShowHidden] = useState(false);

  const familyState = useSelector((state: RootState) => state.family);
  const built = useMemo(
    () => selectBuildTree({ family: familyState }),
    [familyState],
  );
  const role = selectRole({ family: familyState });

  const nodesDraggable = role !== "VIEWER";

  const nodes = (built.nodes as Array<Record<string, unknown>>).map((n) => ({
    ...n,
    data: { ...(n.data as Record<string, unknown>), showHidden },
  }));

  const nodeTypes = { familyNode: FamilyMemberNode };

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
      <div className={"absolute top-2 right-2 z-50"}>
        <button
          type={"button"}
          aria-pressed={showHidden}
          onClick={() => setShowHidden((v) => !v)}
        >
          Hiện lớp ẩn
        </button>
      </div>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes as never}
          edges={built.edges as never}
          nodeTypes={nodeTypes as never}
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
