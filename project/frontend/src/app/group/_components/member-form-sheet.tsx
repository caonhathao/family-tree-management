"use client";

if (typeof Element !== "undefined" && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

import React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { AppDispatch, RootState } from "@/store";
import {
  memberTagged,
  memberUpserted,
  relationAdded,
  relationDeleted,
  treeLoaded,
} from "@/store/family/familySlice";
import { selectDirty, selectRole } from "@/store/family/familySelectors";
import type { ITreeData, ITreeMember } from "@/types/tree.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector, useStore } from "react-redux";
import { memberFormSchema } from "@/modules/family/family.client-schemas";
import z from "zod";
import {
  assignMediaAction,
  getFamilyTreeAction,
} from "@/modules/family/tree.actions";
import { pinSelfAction } from "@/modules/group-family/group-family.actions";
import { Toaster } from "@/components/shared/toast";
import { mockDb } from "@/mocks/wireframe/db";

export type MemberFormValues = z.infer<typeof memberFormSchema>;

export { memberFormSchema };

export interface MemberFormSheetProps {
  open?: boolean;
  openState?: boolean;
  onOpenChange?: (open: boolean) => void;
  setOpenState?: (open: boolean) => void;
  currentData?: ITreeMember | null;
  editingMember?: ITreeMember | null;
  member?: ITreeMember | null;
  groupId?: string;
}

function parentsOf(memberId: string, origin: ITreeData | null) {
  const rels = origin?.relationships ?? [];
  const members = origin?.members ?? [];
  const byId = new Map(members.map((m) => [m.id, m]));
  const fathers: string[] = [];
  const mothers: string[] = [];
  let fatherRelId: string | undefined;
  let motherRelId: string | undefined;
  for (const r of rels) {
    if (r.kind !== "PARENT" || r.toId !== memberId) continue;
    const p = byId.get(r.fromId);
    if (p?.gender === "FEMALE") {
      mothers.push(r.fromId);
      if (!motherRelId) motherRelId = r.id;
    } else {
      fathers.push(r.fromId);
      if (!fatherRelId) fatherRelId = r.id;
    }
  }
  return {
    fatherId: fathers[0],
    motherId: mothers[0],
    fatherRelId,
    motherRelId,
  };
}

export function MemberFormSheet(props: MemberFormSheetProps) {
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore();
  const origin = useSelector(
    (state: RootState) => state.family.origin,
  ) as ITreeData | null;

  const editing =
    props.currentData ?? props.editingMember ?? props.member ?? null;

  const controlled = props.open !== undefined || props.openState !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(true);
  const openValue = controlled
    ? Boolean(props.open ?? props.openState)
    : internalOpen;

  const { setOpenState, onOpenChange } = props;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (setOpenState) setOpenState(next);
      if (onOpenChange) onOpenChange(next);
      if (!controlled) setInternalOpen(next);
    },
    [setOpenState, onOpenChange, controlled],
  );

  const members = origin?.members ?? [];
  const p = editing ? parentsOf(editing.id, origin) : null;
  const groupId = props.groupId;
  const role = useSelector((state: RootState) => selectRole(state));
  const media = origin?.media ?? mockDb.media;
  const [selectedMedia, setSelectedMedia] = React.useState<string>(
    editing?.mediaId ?? media[0]?.id ?? "",
  );
  const [pinned, setPinned] = React.useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = React.useState<boolean>(false);

  const defaultValues: MemberFormValues = {
    fullName: editing?.fullName ?? "",
    gender: editing?.gender ?? "",
    dateOfBirth: editing?.dateOfBirth ?? "",
    dateOfDeath: editing?.dateOfDeath ?? "",
    isAlive: editing?.isAlive ?? true,
    biography: editing?.biography ?? "",
    fatherId: p?.fatherId ?? "",
    motherId: p?.motherId ?? "",
    mediaId: editing?.mediaId ?? "",
  };

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues,
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const isAlive = watch("isAlive");

  React.useEffect(() => {
    if (isAlive) setValue("dateOfDeath", "");
  }, [isAlive, setValue]);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!next && isDirty) {
        setConfirmOpen(true);
        return;
      }
      if (!next) reset();
      setOpen(next);
    },
    [isDirty, reset, setOpen],
  );

  const discardChanges = () => {
    reset();
    setConfirmOpen(false);
    setOpen(false);
  };

  const onSubmit = (values: MemberFormValues) => {
    const reduxState = store.getState() as RootState;
    const dirty = selectDirty(reduxState);
    const isEdit = !!editing;
    const nextId = (dirty?.created?.size ?? 0) + 1;
    const clientRef = isEdit && editing ? editing.id : `tmp_${nextId}`;

    const member: ITreeMember = {
      id: clientRef,
      fullName: values.fullName,
      gender: values.gender ?? "",
      dateOfBirth: values.dateOfBirth || undefined,
      dateOfDeath: values.isAlive ? undefined : values.dateOfDeath || undefined,
      isAlive: values.isAlive ?? true,
      biography: values.biography || undefined,
      avatarUrl: values.mediaId || editing?.avatarUrl,
      mediaId: values.mediaId || editing?.mediaId,
      status: editing?.status ?? "ACTIVE",
    };

    dispatch(memberUpserted(member));

    if (!isEdit) {
      if (values.fatherId) {
        dispatch(
          relationAdded({
            fromId: values.fatherId,
            toId: clientRef,
            kind: "PARENT",
          }),
        );
      }
      if (values.motherId) {
        dispatch(
          relationAdded({
            fromId: values.motherId,
            toId: clientRef,
            kind: "PARENT",
          }),
        );
      }
    } else if (editing) {
      const oldFather = p?.fatherId;
      if (values.fatherId && values.fatherId !== oldFather) {
        if (oldFather && p?.fatherRelId)
          dispatch(relationDeleted(p.fatherRelId));
        dispatch(
          relationAdded({
            fromId: values.fatherId,
            toId: editing.id,
            kind: "PARENT",
          }),
        );
      } else if (!values.fatherId && oldFather && p?.fatherRelId) {
        dispatch(relationDeleted(p.fatherRelId));
      }
      const oldMother = p?.motherId;
      if (values.motherId && values.motherId !== oldMother) {
        if (oldMother && p?.motherRelId)
          dispatch(relationDeleted(p.motherRelId));
        dispatch(
          relationAdded({
            fromId: values.motherId,
            toId: editing.id,
            kind: "PARENT",
          }),
        );
      } else if (!values.motherId && oldMother && p?.motherRelId) {
        dispatch(relationDeleted(p.motherRelId));
      }
    }

    setOpen(false);
    reset();
  };

  return (
    <>
      <Sheet open={openValue} onOpenChange={handleOpenChange}>
        <SheetContent
          side={"right"}
          showCloseButton={false}
          className={"flex h-full flex-col gap-0 p-0 sm:max-w-lg"}
        >
          <SheetHeader className={"border-b px-4 py-3"}>
            <div className={"flex items-start justify-between gap-3"}>
              <div className={"min-w-0"}>
                <SheetTitle>
                  {editing ? "Sửa thành viên" : "Thêm thành viên"}
                </SheetTitle>
                <p className={"text-sm text-muted-foreground"}>
                  {editing
                    ? `${editing.fullName} · cập nhật thông tin`
                    : "Điền thông tin thành viên mới"}
                </p>
              </div>
              <div className={"flex items-center gap-2"}>
                {isDirty && <Badge variant={"tertiary"}>Chưa lưu</Badge>}
                <button
                  type={"button"}
                  aria-label={"Đóng form"}
                  className={
                    "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
                  }
                  onClick={() => handleOpenChange(false)}
                >
                  ×
                </button>
              </div>
            </div>
          </SheetHeader>

          <div className={"flex-1 overflow-y-auto px-4 py-4"}>
            {isDirty && (
              <div
                className={
                  "mb-4 flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm"
                }
              >
                <span className={"font-medium"}>Có thay đổi chưa lưu</span>
              </div>
            )}

            <form
              id={"member-form"}
              onSubmit={handleSubmit(onSubmit)}
              className={"flex flex-col gap-4"}
            >
              <FieldGroup>
                <Field>
                  <Label htmlFor={"fullName"}>Họ và tên*</Label>
                  <Input
                    id={"fullName"}
                    {...register("fullName")}
                    placeholder={"Nhập họ tên"}
                  />
                  {errors.fullName && (
                    <span className={"text-xs text-red-500"}>
                      {errors.fullName.message}
                    </span>
                  )}
                </Field>

                <Field>
                  <Label htmlFor={"gender"}>Giới tính</Label>
                  <Controller
                    name={"gender"}
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger
                          id={"gender"}
                          aria-label={"Giới tính"}
                          className={"w-full"}
                        >
                          <SelectValue placeholder={"Chọn"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value={"MALE"}>Nam</SelectItem>
                            <SelectItem value={"FEMALE"}>Nữ</SelectItem>
                            <SelectItem value={"OTHER"}>Khác</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <div className={"grid grid-cols-1 gap-4 sm:grid-cols-2"}>
                  <Field>
                    <Label htmlFor={"dateOfBirth"}>Ngày sinh</Label>
                    <Input
                      id={"dateOfBirth"}
                      type={"date"}
                      {...register("dateOfBirth")}
                    />
                    {errors.dateOfBirth && (
                      <span className={"text-xs text-red-500"}>
                        {errors.dateOfBirth.message}
                      </span>
                    )}
                  </Field>
                  <Field>
                    <Label htmlFor={"dateOfDeath"}>Ngày mất</Label>
                    <Input
                      id={"dateOfDeath"}
                      type={"date"}
                      disabled={isAlive}
                      {...register("dateOfDeath")}
                    />
                    {errors.dateOfDeath && (
                      <span className={"text-xs text-red-500"}>
                        {errors.dateOfDeath.message}
                      </span>
                    )}
                  </Field>
                </div>

                <div className={"flex items-center gap-2"}>
                  <Controller
                    name={"isAlive"}
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        id={"isAlive"}
                        checked={field.value ?? true}
                        onCheckedChange={(v) => field.onChange(Boolean(v))}
                      />
                    )}
                  />
                  <Label htmlFor={"isAlive"}>Còn sống</Label>
                </div>

                <Field>
                  <Label htmlFor={"biography"}>Tiểu sử</Label>
                  <Textarea id={"biography"} {...register("biography")} />
                </Field>

                <div className={"grid grid-cols-1 gap-4 sm:grid-cols-2"}>
                  <Field>
                    <Label htmlFor={"fatherId"}>Cha</Label>
                    <Controller
                      name={"fatherId"}
                      control={control}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <SelectTrigger
                            id={"fatherId"}
                            aria-label={"Cha"}
                            className={"w-full"}
                          >
                            <SelectValue placeholder={"Chọn"} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {members.map((m) => (
                                <SelectItem key={m.id} value={m.id}>
                                  {m.fullName}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                  <Field>
                    <Label htmlFor={"motherId"}>Mẹ</Label>
                    <Controller
                      name={"motherId"}
                      control={control}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <SelectTrigger
                            id={"motherId"}
                            aria-label={"Mẹ"}
                            className={"w-full"}
                          >
                            <SelectValue placeholder={"Chọn"} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {members.map((m) => (
                                <SelectItem key={m.id} value={m.id}>
                                  {m.fullName}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                </div>

                <Field>
                  <Label>Ảnh</Label>
                  {role === "OWNER" || role === "EDITOR" ? (
                    <div className={"grid grid-cols-4 gap-2"}>
                      {media.map((ph) => (
                        <button
                          key={ph.id}
                          type={"button"}
                          onClick={() => {
                            setSelectedMedia(ph.id);
                            setValue("mediaId", ph.id);
                            if (editing?.id && groupId) {
                              void assignMediaAction(
                                groupId,
                                editing.id,
                                ph.id,
                              ).then((res) => {
                                if (
                                  res &&
                                  (res as { success?: boolean }).success !==
                                    false
                                ) {
                                  Toaster({
                                    title: "Thành công",
                                    description: "Đã gán ảnh",
                                    type: "success",
                                  });
                                } else {
                                  Toaster({
                                    title: "Lỗi",
                                    description: "Không thể gán ảnh",
                                    type: "error",
                                  });
                                }
                              });
                            }
                          }}
                          className={
                            "border rounded p-1 " +
                            (selectedMedia === ph.id ? "border-blue-500" : "")
                          }
                        >
                          <Image
                            src={ph.url}
                            alt={ph.id}
                            width={160}
                            height={48}
                            className={"w-full h-12 object-cover"}
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className={"flex items-center gap-2 mt-2"}>
                    <Checkbox
                      id={"pinMedia"}
                      checked={pinned}
                      onCheckedChange={(v) => {
                        setPinned(Boolean(v));
                        if (Boolean(v)) {
                          void (async () => {
                            const memberId =
                              editing?.id ?? props.member?.id ?? null;
                            if (!memberId || !groupId) {
                              Toaster({
                                title: "Lỗi",
                                description: "Không thể gắn ảnh",
                                type: "error",
                              });
                              return;
                            }
                            const res = await pinSelfAction(
                              groupId,
                              memberId,
                              selectedMedia || media[0]?.id || "",
                            );
                            if (
                              res &&
                              (res as { success?: boolean }).success !== false
                            ) {
                              const reduxState = store.getState() as RootState;
                              const dirty = selectDirty(reduxState);
                              const hasDirty =
                                (dirty.created?.size ?? 0) > 0 ||
                                (dirty.updated?.size ?? 0) > 0 ||
                                (dirty.createdRelations instanceof Map
                                  ? dirty.createdRelations.size
                                  : 0) > 0 ||
                                (dirty.deletedRelations instanceof Set
                                  ? dirty.deletedRelations.size
                                  : 0) > 0;
                              if (!hasDirty && groupId) {
                                const tree = await getFamilyTreeAction(groupId);
                                if (tree) dispatch(treeLoaded(tree));
                              } else if (editing) {
                                dispatch(
                                  memberUpserted({
                                    ...editing,
                                    mediaId: selectedMedia || media[0]?.id,
                                  } as ITreeMember),
                                );
                              }
                            } else {
                              Toaster({
                                title: "Lỗi",
                                description: "Không thể gắn ảnh",
                                type: "error",
                              });
                            }
                          })();
                        } else {
                          Toaster({
                            title: "Thông báo",
                            description: "Đã bỏ gắn ảnh",
                            type: "info",
                          });
                        }
                      }}
                    />
                    <Label htmlFor={"pinMedia"}>
                      Gắn ảnh của tôi vào node này
                    </Label>
                  </div>
                </Field>
              </FieldGroup>

              {editing && (
                <div className={"flex gap-2"}>
                  {editing.status === "UNKNOWN" ? (
                    <Button
                      type={"button"}
                      variant={"outline"}
                      onClick={() =>
                        dispatch(memberTagged(editing.id, "ACTIVE"))
                      }
                    >
                      Bỏ đánh dấu
                    </Button>
                  ) : (
                    <Button
                      type={"button"}
                      variant={"outline"}
                      onClick={() =>
                        dispatch(memberTagged(editing.id, "UNKNOWN"))
                      }
                    >
                      Đánh dấu không rõ
                    </Button>
                  )}
                </div>
              )}
            </form>
          </div>

          <div
            className={
              "sticky bottom-0 flex items-center justify-end gap-2 border-t bg-background px-4 py-3"
            }
          >
            <Button
              type={"button"}
              variant={"outline"}
              onClick={() => handleOpenChange(false)}
            >
              Huỷ
            </Button>
            <Button
              type={"submit"}
              form={"member-form"}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang lưu…" : editing ? "Cập nhật" : "Tạo"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className={"sm:max-w-md"}>
          <DialogHeader>
            <DialogTitle>Bỏ thay đổi?</DialogTitle>
            <DialogDescription>
              Các thay đổi chưa lưu sẽ bị mất.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type={"button"}
              variant={"outline"}
              onClick={() => setConfirmOpen(false)}
            >
              Huỷ
            </Button>
            <Button
              type={"button"}
              variant={"destructive"}
              onClick={discardChanges}
            >
              Bỏ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default MemberFormSheet;
