"use client";

import {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  Node,
  OnEdgesChange,
  OnNodesChange,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useEffect } from "react";
import { FamilyMemberNode } from "./family-member-node";

const nodeTypes = {
  familyNode: FamilyMemberNode,
};

const FlowFitView = ({
  layoutVersion,
  nodes,
}: {
  layoutVersion: number;
  nodes: Node[];
}) => {
  const { fitView } = useReactFlow();
  useEffect(() => {
    if (layoutVersion > 0 && nodes.length > 0) {
      fitView({ padding: 0.2, duration: 400 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutVersion]);
  return null;
};

interface FlowCanvasProps {
  nodes: Node[];
  edges: Edge[];
  layoutVersion: number;
  nodesDraggable: boolean;
  showGrid: boolean;
  onNodesChange: OnNodesChange<Node>;
  onEdgesChange: OnEdgesChange<Edge>;
  onConnect: (connection: Connection) => void;
  onNodeDoubleClick: (event: React.MouseEvent, node: Node) => void;
  onEdgeClick: (event: React.MouseEvent, edge: Edge) => void;
  onNodeDragStop: (event: React.MouseEvent, node: Node) => void;
}

export const FlowCanvas = ({
  nodes,
  edges,
  layoutVersion,
  nodesDraggable,
  showGrid,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeDoubleClick,
  onEdgeClick,
  onNodeDragStop,
}: FlowCanvasProps) => {
  return (
    <ReactFlowProvider>
      <FlowFitView layoutVersion={layoutVersion} nodes={nodes} />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        connectionRadius={60}
        nodeTypes={nodeTypes}
        fitView
        onNodeDoubleClick={onNodeDoubleClick}
        onEdgeClick={onEdgeClick}
        nodesDraggable={nodesDraggable}
        onNodeDragStop={onNodeDragStop}
      >
        {showGrid && <Background variant={BackgroundVariant.Dots} gap={20} />}
        <Controls />
      </ReactFlow>
    </ReactFlowProvider>
  );
};

