/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
"use client";
import { IResponseGroupFamilyDetailDto } from "@/modules/group-family/group-family.dto";
import { FamilyInfoDrawer } from "./family-info-drawer";
import { PanelEditor } from "./menu-editor/panel-editor";
import { useEffect, useMemo, useRef, useState } from "react";
import NewFamilyMemberForm from "./forms/family-member-form";
import { IDraftFamilyData } from "@/types/draft.types";
import NewFamilyForm from "./forms/new-family-form";
import { mapDraftToFlow, computeLabels } from "@/lib/utils";
import { layoutTree } from "@/lib/family/derive";
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  Connection,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { FamilyMemberNode } from "./react-flow/family-member-node";
import { IFamilyMemberDto } from "@/modules/family-member/family-member.dto";
import RelationshipForm from "./forms/relationship-form";
import { IRelationshipDto } from "@/modules/relationships/relationship.dto";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import { layoutMoved, treeLoaded } from "@/store/family/familySlice";
import {
  selectBuildTree,
  selectRole,
  selectSaveState,
} from "@/store/family/familySelectors";
import { TreeConflictDialog } from "./tree-conflict-dialog";
import isEqual from "lodash.isequal";
import FamilySettingDrawer from "./family-setting-drawer";
import { ApiResponse } from "@/types/api.types";
import { EventCalendar } from "./event-calendar";
import { DayEventsDialog } from "./day-events-dialog";
import { MEMBER_ROLE, GENDER } from "@/types/enums";
import { Toaster } from "@/components/shared/toast";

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

export const GroupContentPage = ({
  group,
  family,
}: {
  group:
    | IResponseGroupFamilyDetailDto
    | ApiResponse<IResponseGroupFamilyDetailDto>;
  family: IDraftFamilyData | ApiResponse<IDraftFamilyData, unknown>;
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const constrainRef = useRef<HTMLDivElement>(null);
  const [openFamilyForm, setOpenFamilyForm] = useState<boolean>(false);
  const [openRelationForm, setOpenRelationForm] = useState<boolean>(false);
  const [openFamilyMemberForm, setOpenFamilyMemberForm] =
    useState<boolean>(false);
  const [showGrid, setShowGrid] = useState(true);
  const [nodesDraggable, setNodesDraggable] = useState(true);
  const [editingMember, setEditingMember] = useState<IFamilyMemberDto | null>(
    null,
  );

  if (!openFamilyMemberForm && editingMember !== null) setEditingMember(null);

  const [editingRelation, setEditingRelation] =
    useState<IRelationshipDto | null>(null);

  const [prefillRelation, setPrefillRelation] = useState<{
    fromMemberId: string;
    toMemberId: string;
  } | null>(null);
  const [tempEdgeId, setTempEdgeId] = useState<string | null>(null);
  const [layoutVersion, setLayoutVersion] = useState(0);
  if (!openRelationForm && editingRelation !== null) setEditingRelation(null);
  if (!openRelationForm && prefillRelation !== null) setPrefillRelation(null);

  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [openDayDialog, setOpenDayDialog] = useState<boolean>(false);
  const [pinnedMemberId, setPinnedMemberId] = useState<string | null>(null);

  const origin = useSelector((state: RootState) => state.family.origin);
  const saveState = useSelector((state: RootState) => selectSaveState(state));
  const draft = (origin ?? {}) as any;
  const { profile } = useSelector((state: RootState) => state.user);

  const memberNameMap = useMemo(
    () => new Map(draft.members.map((m) => [m.localId, m.fullName])),
    [draft.members],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  if (!openRelationForm && tempEdgeId !== null) {
    setEdges((eds) => eds.filter((e) => e.id !== tempEdgeId));
    setTempEdgeId(null);
  }

  const onNodeDoubleClick = (event: React.MouseEvent, node: Node) => {
    const member = draft.members.find((m) => m.localId === node.id);
    if (member) {
      setEditingMember(member);
      setOpenFamilyMemberForm(true); // Mở form
    }
  };

  const onEdgeClick = (event: React.MouseEvent, edge: Edge) => {
    // Tìm relationship trong draft dựa trên id của edge
    const relation = draft.relationships.find((r) => r.localId === edge.id);
    if (relation) {
      setEditingRelation(relation);
      setOpenRelationForm(true);
    }
  };

  const onConnect = (connection: Connection) => {
    if (!connection.source || !connection.target) return;

    if (connection.source === connection.target) {
      Toaster({
        title: "Cảnh báo",
        description: "Không thể tự kết nối chính mình.",
        type: "warning",
      });
      return;
    }

    const isExist = draft.relationships.some(
      (r) =>
        (r.fromMemberId === connection.source &&
          r.toMemberId === connection.target) ||
        (r.fromMemberId === connection.target &&
          r.toMemberId === connection.source),
    );
    if (isExist) {
      Toaster({
        title: "Cảnh báo",
        description: "Mối quan hệ giữa 2 thành viên này đã tồn tại.",
        type: "warning",
      });
      return;
    }

    const tempId = `temp_${connection.source}_${connection.target}`;
    const tempEdge: Edge = {
      id: tempId,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      type: "smoothstep",
      animated: true,
      style: { stroke: "#eab308", strokeWidth: 2 },
      label: "TẠM",
    };

    setEdges((eds) => [...eds, tempEdge]);
    setTempEdgeId(tempId);
    setPrefillRelation({
      fromMemberId: connection.source,
      toMemberId: connection.target,
    });
    setOpenRelationForm(true);
  };

  const onLayout = () => {
    const positions = layoutTree(
      (draft.members as unknown[]).map((m: unknown) => {
        const mm = m as Record<string, unknown>;
        return {
          id: mm.localId,
          fullName: mm.fullName,
          gender: mm.gender,
          dateOfBirth: mm.dateOfBirth,
          dateOfDeath: mm.dateOfDeath,
          isAlive: mm.isAlive,
          biography: mm.biography,
          avatarUrl: mm.avatarUrl,
          status: "ACTIVE",
        };
      }) as Parameters<typeof layoutTree>[0],
      (draft.relationships as unknown[]).map((r: unknown) => {
        const rr = r as Record<string, unknown>;
        const isChild = rr.type === "CHILD";
        return {
          id: rr.localId,
          fromId: isChild ? rr.toMemberId : rr.fromMemberId,
          toId: isChild ? rr.fromMemberId : rr.toMemberId,
          kind: (isChild ? "PARENT" : rr.type) as "PARENT" | "SPOUSE",
        };
      }) as Parameters<typeof layoutTree>[1],
    );

    // Layout positions are session-only via store (Task 3); full wiring in Task 4.
    setLayoutVersion((v) => v + 1);
    //console.log("Sơ đồ đã được cập nhật tọa độ vào Draft!");
  };

  const onNodeDragStop = (event: React.MouseEvent, node: Node) => {
    dispatch(layoutMoved(node.id, node.position.x, node.position.y));
  };

  useEffect(() => {
    // no-op: tree is loaded via TreeProvider/server props in Task 3+
  }, [dispatch, family]);

  const serverPinnedMemberId =
    group && "id" in group
      ? (group.groupMembers.find(
          (m) => m.member.userProfile.userId === profile?.id,
        )?.pinnedMemberId ?? null)
      : null;

  if (serverPinnedMemberId !== pinnedMemberId) {
    setPinnedMemberId(serverPinnedMemberId);
  }

  const labels = useMemo(() => {
    if (!pinnedMemberId) return new Map<string, string>();
    return computeLabels(pinnedMemberId, draft);
  }, [pinnedMemberId, draft]);

  useEffect(() => {
    if (false && draft && draft.members) {
      const { nodes: flowNodes, edges: flowEdges } = mapDraftToFlow(
        draft,
        "familyNode",
        labels,
      );
      const nodesWithPinned = flowNodes.map((node) => ({
        ...node,
        data: { ...node.data, isPinned: node.id === pinnedMemberId },
      }));
      setNodes(nodesWithPinned);
      setEdges(flowEdges);
    }
  }, [draft, labels, pinnedMemberId, setNodes, setEdges]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Kiểm tra logic isDirty từ Redux
      // Lưu ý: isDirty = !isEqual(draft, origin)
      if (!isEqual(draft, origin)) {
        const message =
          "Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn thoát?";
        e.preventDefault();
        e.returnValue = message; // Hiển thị thông báo chuẩn của trình duyệt
        return message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [draft]);

  if (group && "id" in group) {
    const canManage = group.groupMembers.some(
      (m) =>
        m.member.userProfile.userId === profile.id &&
        (m.role === MEMBER_ROLE.OWNER || m.role === MEMBER_ROLE.EDITOR),
    );

    return (
      <div
        ref={constrainRef}
        className={"relative h-[calc(100vh-3.5rem)] w-full overflow-hidden"}
      >
        <PanelEditor
          constraintsRef={constrainRef}
          setOpenFamilyForm={setOpenFamilyForm}
          setOpenFamilyMemberForm={setOpenFamilyMemberForm}
          setOpenRelationshipForm={setOpenRelationForm}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
          onLayout={onLayout}
          nodesDraggable={nodesDraggable}
          setNodesDraggable={setNodesDraggable}
          groupId={group.id}
        />
        {/* this section is for settings, info and other actions related to the family tree. It is fixed on the top right corner of the screen and contains drawers for family info and settings. */}
        <div className={"w-fit fixed top-20 right-5 z-50 flex flex-col gap-3"}>
          <EventCalendar
            groupId={group.id}
            onSelectDay={(date) => {
              setSelectedDay(date);
              setOpenDayDialog(true);
            }}
          />
          <FamilyInfoDrawer data={group} />
          <FamilySettingDrawer data={group} />
        </div>

        {selectedDay && (
          <DayEventsDialog
            groupId={group.id}
            canManage={canManage}
            date={selectedDay}
            openState={openDayDialog}
            setOpenState={setOpenDayDialog}
          />
        )}

        {openFamilyMemberForm && (
          <NewFamilyMemberForm
            currentData={editingMember}
            setCurrentData={setEditingMember}
            openState={openFamilyMemberForm}
            setOpenState={setOpenFamilyMemberForm}
            groupId={group.id}
            pinnedMemberId={pinnedMemberId}
            setPinnedMemberId={setPinnedMemberId}
          />
        )}
        {openFamilyForm && (
          <NewFamilyForm
            openState={openFamilyForm}
            setOpenState={setOpenFamilyForm}
          />
        )}
        {openRelationForm && (
          <RelationshipForm
            openState={openRelationForm}
            setOpenState={setOpenRelationForm}
            setCurrentData={setEditingRelation}
            currentData={editingRelation}
            prefillMemberIds={prefillRelation}
            memberNameMap={memberNameMap}
          />
        )}
        <div className={"w-full h-full border bg-slate-50"}>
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
              {showGrid && (
                <Background variant={BackgroundVariant.Dots} gap={20} />
              )}{" "}
              <Controls />
            </ReactFlow>
          </ReactFlowProvider>
        </div>
        {saveState === "conflict" ? (
          <TreeConflictDialog
            groupId={group && "id" in group ? group.id : undefined}
          />
        ) : null}
      </div>
    );
  }
};
