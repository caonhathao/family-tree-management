/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
"use client";
import { IResponseGroupFamilyDetailDto } from "@/modules/group-family/group-family.dto";
import { FamilyInfoDrawer } from "./family-info-drawer";
import { PanelEditor } from "./menu-editor/panel-editor";
import { useEffect, useMemo, useRef, useState } from "react";
import { IDraftFamilyData } from "@/types/draft.types";
import NewFamilyForm from "./forms/new-family-form";
import { MemberFormSheet } from "./member-form-sheet";
import { getFamilyTreeAction } from "@/modules/family/tree.actions";
import { treeLoaded } from "@/store/family/familySlice";
import { selectBuildTree, selectRole } from "@/store/family/familySelectors";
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
import { MemberSearchDialog } from "./member-search-dialog";
import { Search } from "lucide-react";
import RelationshipForm from "./forms/relationship-form";
import { IRelationshipDto } from "@/modules/relationships/relationship.dto";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import { layoutMoved } from "@/store/family/familySlice";
import { selectSaveState } from "@/store/family/familySelectors";
import { TreeConflictDialog } from "./tree-conflict-dialog";
import isEqual from "lodash.isequal";
import FamilySettingDrawer from "./family-setting-drawer";
import { ApiResponse } from "@/types/api.types";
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

const FlowBridge = ({ flowRef }: { flowRef: { current: any } }) => {
  const rf = useReactFlow();
  useEffect(() => {
    flowRef.current = rf;
  }, [rf, flowRef]);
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
  const flowRef = useRef<any>(null);
  const [openFamilyForm, setOpenFamilyForm] = useState<boolean>(false);
  const [openRelationForm, setOpenRelationForm] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState(true);
  const [nodesDraggable, setNodesDraggable] = useState(true);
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

  const [openMemberForm, setOpenMemberForm] = useState<boolean>(false);
  const [showHidden, setShowHidden] = useState<boolean>(false);
  const [openSearch, setOpenSearch] = useState<boolean>(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const familyState = useSelector((state: RootState) => state.family);
  const origin = familyState.origin;
  const saveState = selectSaveState({ family: familyState });
  const role = selectRole({ family: familyState });
  const built = useMemo(
    () => selectBuildTree({ family: familyState }),
    [familyState],
  );
  const draft = (origin ?? {}) as any;

  const memberNameMap = useMemo(
    () =>
      new Map(
        (draft.members ?? []).map((m: any) => [m.localId ?? m.id, m.fullName]),
      ),
    [draft.members],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const flowNodes = useMemo(
    () =>
      (built.nodes as Node[]).map((n) => ({
        ...n,
        data: { ...n.data, showHidden, highlighted: n.id === highlightedId },
      })),
    [built.nodes, showHidden, highlightedId],
  );
  const flowEdges = built.edges as Edge[];

  useEffect(() => {
    setNodes(flowNodes);
  }, [flowNodes, setNodes]);
  useEffect(() => {
    setEdges(flowEdges);
  }, [flowEdges, setEdges]);

  if (!openRelationForm && tempEdgeId !== null) {
    setEdges((eds) => eds.filter((e) => e.id !== tempEdgeId));
    setTempEdgeId(null);
  }

  const onNodeDoubleClick = (_event: React.MouseEvent, _node: Node) => {
    // Member editing now handled by MemberFormSheet in the tree screen.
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
    layoutTree(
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

  useEffect(() => {
    if (group && "id" in group) {
      getFamilyTreeAction(group.id).then((tree) => {
        if (tree) dispatch(treeLoaded(tree));
      });
    }
  }, [dispatch, group]);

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
    return (
      <div
        ref={constrainRef}
        className={"relative h-[calc(100vh-3.5rem)] w-full overflow-hidden"}
      >
        <PanelEditor
          constraintsRef={constrainRef}
          setOpenFamilyForm={setOpenFamilyForm}
          setOpenFamilyMemberForm={setOpenMemberForm}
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
          <button
            type={"button"}
            aria-label={"Tìm người trên cây"}
            onClick={() => setOpenSearch(true)}
          >
            <Search className={"h-4 w-4"} />
          </button>
          <button
            type={"button"}
            aria-pressed={showHidden}
            onClick={() => setShowHidden((v) => !v)}
          >
            Hiện lớp ẩn
          </button>
          <FamilyInfoDrawer data={group} />
          <FamilySettingDrawer data={group} />
        </div>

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
        <MemberFormSheet
          openState={openMemberForm}
          setOpenState={setOpenMemberForm}
          groupId={group && "id" in group ? group.id : undefined}
        />
        <MemberSearchDialog
          groupId={group.id}
          showHidden={showHidden}
          open={openSearch}
          onOpenChange={setOpenSearch}
          onSelect={(memberId) => {
            setHighlightedId(memberId);
            const node = nodes.find((n) => n.id === memberId);
            if (node && flowRef.current) {
              flowRef.current.setCenter(node.position.x, node.position.y, {
                zoom: 1.5,
                duration: 400,
              });
            }
          }}
        />
        <div className={"relative w-full h-full border bg-background"}>
          <div
            className={
              "pointer-events-none absolute bottom-3 right-3 z-10 rounded-md border bg-background/80 p-2 text-xs text-foreground"
            }
          >
            <div className={"flex items-center gap-2"}>
              <span className={"size-2 rounded-full bg-primary"} />
              <span>Thành viên</span>
            </div>
          </div>
          <ReactFlowProvider>
            <FlowBridge flowRef={flowRef} />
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
              nodesDraggable={role !== "VIEWER" && nodesDraggable}
              onNodeDragStop={onNodeDragStop}
            >
              {showGrid && (
                <Background variant={BackgroundVariant.Dots} gap={20} />
              )}{" "}
              <Controls />
            </ReactFlow>
          </ReactFlowProvider>
        </div>
        {nodes.length === 0 && (
          <div
            className={
              "absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 text-center"
            }
          >
            <div className={"text-lg font-semibold"}>Chưa có thành viên</div>
            <button
              type={"button"}
              className={
                "rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground"
              }
              onClick={() => setOpenMemberForm(true)}
            >
              Thêm thành viên
            </button>
          </div>
        )}
        <nav
          className={
            "md:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around border-t bg-background p-2 text-xs"
          }
        >
          <span>Cây</span>
          <span>Media</span>
          <span>Sự kiện</span>
          <span>Hoạt động</span>
          <span>Thùng rác</span>
        </nav>
        {saveState === "conflict" ? (
          <TreeConflictDialog
            groupId={group && "id" in group ? group.id : undefined}
          />
        ) : null}
      </div>
    );
  }
};
