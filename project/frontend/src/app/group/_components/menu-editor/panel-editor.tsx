/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { LoaderModule } from "@/components/shared/loader-module";
import { Toaster } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppDispatch, RootState } from "@/store";
import {
  saveStarted,
  saveCompleted,
  saveConflict,
  saveFailed,
} from "@/store/family/familySlice";
import { selectDirty, selectRole } from "@/store/family/familySelectors";
import { motion, useDragControls } from "framer-motion";
import isEqual from "lodash.isequal";
import {
  Dispatch,
  SetStateAction,
  useRef,
  useState,
  useTransition,
} from "react";
import { BiDetail } from "react-icons/bi";
import { FaPlus, FaRegSave, FaSort } from "react-icons/fa";
import { IoCreateOutline, IoLink } from "react-icons/io5";
import { LuLayoutPanelTop, LuGripVertical, LuEraser } from "react-icons/lu";
import { MdOutlineGrid4X4 } from "react-icons/md";
import { RiDragMoveFill } from "react-icons/ri";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useRouter } from "next/navigation";
import { buildOperations } from "@/lib/family/derive";
import { applyChangesAction } from "@/modules/family/tree.actions";
import { IDraftFamilyData } from "@/types/draft.types";
export interface IPanelEditorProps {
  groupId: string;
  constraintsRef: React.RefObject<HTMLDivElement | null>;
  setOpenFamilyMemberForm?: Dispatch<SetStateAction<boolean>>;
  setOpenFamilyForm: Dispatch<SetStateAction<boolean>>;
  setOpenRelationshipForm: Dispatch<SetStateAction<boolean>>;
  showGrid: boolean;
  setShowGrid: Dispatch<SetStateAction<boolean>>;
  onLayout: () => void;
  nodesDraggable: boolean;
  setNodesDraggable: Dispatch<SetStateAction<boolean>>;
}

export const handleOpenFamilyMemberForm = ({
  draft,
  setOpenFamilyMemberForm,
}: {
  draft: IDraftFamilyData;
  setOpenFamilyMemberForm: Dispatch<SetStateAction<boolean>>;
}) => {
  if (draft?.family && draft.family.localId === "") {
    Toaster({
      title: "Lỗi",
      description: "Vui lòng tạo sơ đồ trước khi thêm thành viên.",
      type: "error",
      cancel: { label: "OK", onClick: () => {} },
    });
  } else {
    setOpenFamilyMemberForm(true);
  }
};

export async function handleSaveTree(
  dispatch: AppDispatch,
  getState: () => RootState,
  groupId: string,
): Promise<unknown> {
  const state = getState();
  const origin = state.family.origin;
  if (!origin) return null;
  const dirty = selectDirty(state);
  const ops = buildOperations(origin, dirty);
  dispatch(saveStarted());
  const result = await applyChangesAction(groupId, {
    familyId: origin.familyId,
    baseGeneration: origin.generation,
    operations: ops,
  });
  if (result && (result as { ok?: boolean }).ok) {
    dispatch(saveCompleted((result as { tree: any }).tree));
  } else if (result && (result as { kind?: string }).kind === "conflict") {
    dispatch(
      saveConflict((result as { currentGeneration: number }).currentGeneration),
    );
  } else {
    dispatch(saveFailed((result as { message?: string })?.message));
  }
  return result;
}

export const PanelEditor = ({
  groupId,
  constraintsRef,
  setOpenFamilyMemberForm = (() => {}) as Dispatch<SetStateAction<boolean>>,
  setOpenFamilyForm,
  setOpenRelationshipForm,
  showGrid,
  setShowGrid,
  onLayout,
  nodesDraggable,
  setNodesDraggable,
}: IPanelEditorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const controls = useDragControls();
  const isDragging = useRef(false);
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore();
  const router = useRouter();
  const { origin, status } = useSelector((state: RootState) => state.family);
  const draft = (origin ?? {}) as any;
  const isDirty = status === "dirty";
  const role = useSelector((state: RootState) => selectRole(state));
  const startDrag = (e: React.PointerEvent) => {
    controls.start(e);
  };

  const [isPending, startTransition] = useTransition();

  return (
    <motion.div
      drag
      dragControls={controls}
      dragConstraints={constraintsRef}
      dragListener={false}
      dragMomentum={false}
      onDragStart={() => {
        isDragging.current = true;
      }}
      onDragEnd={() => {
        setTimeout(() => (isDragging.current = false), 100);
      }}
      className={
        "absolute z-50 flex items-center bg-background border rounded-lg shadow-lg overflow-hidden touch-none"
      }
      initial={{ x: 20, y: 20 }}
    >
      <div
        onPointerDown={startDrag}
        className={
          "px-1 py-2 cursor-grab active:cursor-grabbing hover:bg-accent flex items-center justify-center border-r"
        }
      >
        <LuGripVertical className={"text-muted-foreground h-4 w-4"} />
      </div>

      <DropdownMenu open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant={"ghost"}
            size={"icon"}
            className={
              "rounded-md h-10 w-10 border hover:bg-accent hover:shadow-md active:scale-[0.98] hover:cursor-pointer"
            }
          >
            <LuLayoutPanelTop className={"h-5 w-5"} />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className={"w-56 lg:w-60"}
          align={"start"}
          side={"right"}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className={"text-xs sm:text-sm lg:text-base"}>
              Chung
            </DropdownMenuLabel>
            <DropdownMenuItem
              className={
                "hover:cursor-pointer text-sm sm:text-base lg:text-base"
              }
              onClick={() =>
                handleOpenFamilyMemberForm({
                  draft: draft,
                  setOpenFamilyMemberForm: setOpenFamilyMemberForm,
                })
              }
            >
              <FaPlus />
              Thêm thành viên
            </DropdownMenuItem>
            <DropdownMenuItem
              className={
                "hover:cursor-pointer text-sm sm:text-base lg:text-base"
              }
              onClick={() => setOpenRelationshipForm(true)}
            >
              <IoLink />
              Thêm quan hệ
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel className={"text-xs sm:text-sm lg:text-base"}>
              Hiển thị
            </DropdownMenuLabel>
            {role !== "VIEWER" && (
              <DropdownMenuItem
                onClick={() =>
                  startTransition(async () => {
                    dispatch(saveStarted());
                    try {
                      const res = await applyChangesAction(groupId, {
                        familyId: origin?.familyId ?? "",
                        baseGeneration: origin?.generation ?? 1,
                        operations: [
                          { type: "LAYOUT_SAVE", positions: [] } as any,
                        ],
                      });
                      if (res.ok) dispatch(saveCompleted(res.tree));
                      else if (res.kind === "conflict")
                        dispatch(saveConflict(res.currentGeneration));
                      else dispatch(saveFailed(res.message));
                    } catch {
                      router.push(
                        `/auth?mode=login&callbackUrl=${encodeURIComponent(
                          typeof window !== "undefined"
                            ? window.location.pathname
                            : "/group",
                        )}`,
                      );
                    }
                  })
                }
                className={
                  "hover:cursor-pointer text-sm sm:text-base lg:text-base"
                }
              >
                <FaSort />
                Sắp xếp sơ đồ
              </DropdownMenuItem>
            )}
            <DropdownMenuCheckboxItem
              checked={showGrid}
              onCheckedChange={setShowGrid}
              className={
                "hover:cursor-pointer text-sm sm:text-base lg:text-base"
              }
            >
              <MdOutlineGrid4X4 />
              Lưới
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={nodesDraggable}
              onCheckedChange={setNodesDraggable}
              className={
                "hover:cursor-pointer text-sm sm:text-base lg:text-base"
              }
            >
              <RiDragMoveFill />
              Cho phép kéo thả
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              className={
                "hover:cursor-pointer text-sm sm:text-base lg:text-base"
              }
            >
              <BiDetail />
              Chi tiết
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          {role !== "VIEWER" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel
                  className={"text-xs sm:text-sm lg:text-base"}
                >
                  Hành động
                </DropdownMenuLabel>
                <DropdownMenuItem
                  className={
                    "hover:cursor-pointer text-sm sm:text-base lg:text-base"
                  }
                  disabled={!isDirty}
                  onClick={() =>
                    startTransition(async () => {
                      try {
                        await handleSaveTree(
                          dispatch,
                          () => store.getState() as RootState,
                          groupId,
                        );
                      } catch {
                        router.push(
                          `/auth?mode=login&callbackUrl=${encodeURIComponent(
                            typeof window !== "undefined"
                              ? window.location.pathname
                              : "/group",
                          )}`,
                        );
                      }
                    })
                  }
                >
                  {isPending ? (
                    <LoaderModule className={"w-1 h-1"} />
                  ) : (
                    <FaRegSave />
                  )}
                  Lưu
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
};

