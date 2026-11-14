/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
"use client";
import { Toaster } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  Select,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { IFamilyMemberDto } from "@/modules/family-member/family-member.dto";
import { FamilyMemberSchema } from "@/modules/family-member/family-member.schemas";
import { AppDispatch, RootState } from "@/store";
import { setDraft } from "@/store/family/familySlice";

import { zodResolver } from "@hookform/resolvers/zod";
import { Dispatch, SetStateAction, useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { v4 } from "uuid";
import { pinMemberAction } from "@/modules/group-family/group-family.actions";

const NewFamilyMemberForm = ({
  currentData,
  openState,

  setCurrentData,
  setOpenState,
  groupId,
  pinnedMemberId,
  setPinnedMemberId,
}: {
  currentData?: IFamilyMemberDto | null;
  openState: boolean;

  setOpenState: Dispatch<SetStateAction<boolean>>;
  setCurrentData: Dispatch<SetStateAction<IFamilyMemberDto | null>>;
  groupId: string;
  pinnedMemberId: string | null;
  setPinnedMemberId: Dispatch<SetStateAction<string | null>>;
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IFamilyMemberDto>({
    resolver: zodResolver(FamilyMemberSchema),
    defaultValues: currentData
      ? {
          ...currentData,
          dateOfBirth: currentData.dateOfBirth
            ? currentData.dateOfBirth.split("T")[0]
            : "",
          dateOfDeath: currentData.dateOfDeath
            ? currentData.dateOfDeath.split("T")[0]
            : "",
        }
      : {
          localId: "",
          fullName: "",
          gender: "",
          dateOfBirth: "",
          dateOfDeath: "",
          isAlive: true,
          biography: "",
          generation: 1,
        },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const isAlive = watch("isAlive");

  const isPinned = currentData ? currentData.localId === pinnedMemberId : false;

  const handlePin = useCallback(async () => {
    if (!currentData) return;
    try {
      if (isPinned) {
        const result = await pinMemberAction(groupId, null);
        if (result && "pinnedMemberId" in result) {
          setPinnedMemberId(null);
          Toaster({
            title: "Thành công",
            description: "Đã bỏ ghim.",
            type: "success",
          });
        }
      } else {
        const result = await pinMemberAction(groupId, currentData.localId);
        if (result && "pinnedMemberId" in result) {
          setPinnedMemberId(currentData.localId);
          Toaster({
            title: "Thành công",
            description: "Đã ghim thành viên.",
            type: "success",
          });
        }
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      Toaster({
        title: "Lỗi",
        description: err?.message || "Không thể ghim thành viên.",
        type: "error",
      });
    }
  }, [currentData, groupId, isPinned, setPinnedMemberId]);

  useEffect(() => {
    if (isAlive) {
      setValue("dateOfDeath", "");
    }
  }, [isAlive, setValue]);

  const origin = useSelector((state: RootState) => state.family.origin);
  const draft = (origin ?? {}) as any;
  // console.log(draft);
  const dispatch = useDispatch<AppDispatch>();
  const onSubmit = (values: IFamilyMemberDto, e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();
    if (draft.family.localId.length === 0) {
      Toaster({
        title: "Hành động thất bại",
        description: "Sơ đồ chưa được tạo.",
        type: "warning",
      });
      return;
    }

    const isUpdate = !!currentData;
    const memberId = isUpdate && currentData ? currentData.localId : v4();
    let position = { x: 0, y: 0 };
    if (!isUpdate && draft.members.length > 0) {
      const lastMember = draft.members[draft.members.length - 1];
      position = {
        x: (lastMember.positionX ?? 0) + 200, // Đặt sang phải một chút
        y: lastMember.positionY ?? 0,
      };
    }

    const finalValues = {
      ...values,
      localId: isUpdate && currentData ? currentData.localId : v4(),
      positionX: position.x,
      positionY: position.y,
    };

    const updatedMembers = isUpdate
      ? draft.members.map((m) =>
          m.localId === memberId ? { ...m, ...finalValues } : m,
        )
      : [...draft.members, finalValues];

    const updatedDraft = {
      ...draft,
      members: updatedMembers,
    };

    dispatch(setDraft(updatedDraft));
    Toaster({
      title: "Hành động thành công",
      description: isUpdate
        ? "Cập nhật thành viên thành công."
        : "Tạo thành viên thành công.",
      type: "success",
    });
    setCurrentData(null);
    setOpenState(false);
    reset();
  };

  const deleteMemberFromDraft = (memberId: string) => {
    const updatedMembers = draft.members.filter((m) => m.localId !== memberId);
    const updatedRelationships = draft.relationships.filter(
      (rel) => rel.fromMemberId !== memberId && rel.toMemberId !== memberId,
    );

    const updateDraft = {
      ...draft,
      members: updatedMembers,
      relationships: updatedRelationships,
    };
    dispatch(setDraft(updateDraft));
    Toaster({
      title: "Đã xóa",
      description: "Thành viên và các quan hệ liên quan đã được gỡ bỏ.",
      type: "info",
    });
    setOpenState(false);
    setCurrentData(null);
    reset();
  };
  return (
    <div className={`absolute z-10 `}>
      <Dialog open={openState} onOpenChange={setOpenState}>
        <DialogContent className={"sm:max-w-sm"}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle className={"text-base sm:text-lg lg:text-xl"}>
                Tạo/Cập nhật thành viên mới
              </DialogTitle>
              <DialogDescription className={"text-sm sm:text-base"}>
                Điền thông tin thành viên vào biểu mẫu dưới đây.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label
                  htmlFor={"fullName"}
                  className={"text-sm sm:text-base lg:text-base"}
                >
                  Họ và tên
                </Label>
                <Input
                  id={"fullName"}
                  type={"text"}
                  required
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <span className={"text-xs text-red-500"}>
                    {errors.fullName.message}
                  </span>
                )}
              </Field>
              <div className={"grid grid-cols-2 gap-4"}>
                <Field>
                  <Label
                    htmlFor={"gender"}
                    className={"text-sm sm:text-base lg:text-base"}
                  >
                    Giới tính
                  </Label>
                  <Controller
                    name={"gender"}
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger
                          className={
                            "hover:cursor-pointer text-sm sm:text-base"
                          }
                        >
                          <SelectValue placeholder={"Chọn"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem
                              value={"MALE"}
                              className={
                                "hover:cursor-pointer text-sm sm:text-base"
                              }
                            >
                              Nam
                            </SelectItem>
                            <SelectItem
                              value={"FEMALE"}
                              className={
                                "hover:cursor-pointer text-sm sm:text-base"
                              }
                            >
                              Nữ
                            </SelectItem>
                            <SelectItem
                              value={"OTHER"}
                              className={
                                "hover:cursor-pointer text-sm sm:text-base"
                              }
                            >
                              Khác
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.gender && (
                    <span className={"text-xs text-red-500"}>
                      {errors.gender.message}
                    </span>
                  )}
                </Field>
                <Field>
                  <Label
                    htmlFor={"generation"}
                    className={"text-sm sm:text-base lg:text-base"}
                  >
                    Thế hệ
                  </Label>
                  <Input
                    id={"generation"}
                    type={"number"}
                    min={1}
                    {...register("generation", { valueAsNumber: true })}
                  />
                  {errors.generation && (
                    <span className={"text-xs text-red-500"}>
                      {errors.generation.message}
                    </span>
                  )}
                </Field>
              </div>
              <div className={"grid grid-cols-2 gap-4"}>
                <Field>
                  <Label
                    htmlFor={"dateOfBirth"}
                    className={"text-sm sm:text-base lg:text-base"}
                  >
                    Ngày sinh
                  </Label>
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
                  <Label
                    htmlFor={"dateOfDeath"}
                    className={"text-sm sm:text-base lg:text-base"}
                  >
                    Ngày mất
                  </Label>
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
              <div className={"flex items-center space-x-2 py-2"}>
                <input
                  type={"checkbox"}
                  id={"isAlive"}
                  className={
                    "h-4 w-4 rounded border-gray-300 hover:cursor-pointer"
                  }
                  {...register("isAlive")}
                />
                <Label
                  htmlFor={"isAlive"}
                  className={"font-normal cursor-pointer text-sm sm:text-base"}
                >
                  Thành viên này còn sống
                </Label>
              </div>
              {currentData && (
                <div className={"flex items-center space-x-2 py-2"}>
                  <input
                    type={"checkbox"}
                    id={"isMe"}
                    className={
                      "h-4 w-4 rounded border-gray-300 hover:cursor-pointer"
                    }
                    checked={isPinned}
                    onChange={handlePin}
                  />
                  <Label
                    htmlFor={"isMe"}
                    className={
                      "font-normal cursor-pointer text-sm sm:text-base"
                    }
                  >
                    Đây là tôi
                  </Label>
                </div>
              )}
              <Field>
                <Label
                  htmlFor={"biography"}
                  className={"text-sm sm:text-base lg:text-base"}
                >
                  Tiểu sử
                </Label>
                <Textarea
                  id={"biography"}
                  placeholder={"Nhập tiểu sử..."}
                  className={"resize-none"}
                  {...register("biography")}
                />
                {errors.biography && (
                  <span className={"text-xs text-red-500"}>
                    {errors.biography.message}
                  </span>
                )}
              </Field>
            </FieldGroup>
            <DialogFooter>
              <div
                className={
                  "w-full pt-3 flex flex-col justify-center items-center lg:flex-row-reverse lg:justify-between gap-1"
                }
              >
                <Button
                  type={"submit"}
                  className={
                    "w-full md:w-4/5 lg:w-fit flex justify-center items-center gap-2 border border-primary/20 hover:shadow-md active:scale-[0.98] text-sm hover:cursor-pointer sm:text-base"
                  }
                >
                  {currentData ? "Cập nhật" : "Tạo"}
                </Button>
                <Button
                  type={"button"}
                  variant={"destructive"}
                  disabled={currentData === null}
                  className={
                    "w-full md:w-4/5 lg:w-fit border border-destructive/20 hover:shadow-md active:scale-[0.98] text-sm hover:cursor-pointer sm:text-base"
                  }
                  onClick={() =>
                    deleteMemberFromDraft(currentData?.localId || "")
                  }
                >
                  Xóa
                </Button>
                <DialogClose asChild>
                  <Button
                    variant={"outline"}
                    className={
                      "w-full md:w-4/5 lg:w-fit text-sm hover:shadow-sm active:scale-[0.98] hover:cursor-pointer sm:text-base"
                    }
                  >
                    Hủy
                  </Button>
                </DialogClose>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default NewFamilyMemberForm;
