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
import { IFamilyDto } from "@/modules/family/family.dto";
import { FamilySchema } from "@/modules/family/family.client-schemas";
import { LINEAGE_TYPE } from "@/types/enums";
import { AppDispatch, RootState } from "@/store";
import { setDraft } from "@/store/family/familySlice";

import { zodResolver } from "@hookform/resolvers/zod";
import { Dispatch, SetStateAction } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { v4 } from "uuid";

const NewFamilyForm = ({
  className,
  openState,
  setOpenState,
}: {
  className?: string;
  openState: boolean;
  setOpenState: Dispatch<SetStateAction<boolean>>;
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,

    formState: { errors },
  } = useForm<IFamilyDto>({
    resolver: zodResolver(FamilySchema),
    defaultValues: {
      localId: "",
      name: "",
      description: "",
      lineageType: LINEAGE_TYPE.PATRIARCHAL,
    },
  });
  const origin = useSelector((state: RootState) => state.family.origin);
  const draft = (origin ?? {}) as any;
  const dispatch = useDispatch<AppDispatch>();
  const onSubmit = (values: IFamilyDto, e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();
    if (draft.family.localId.length !== 0) {
      Toaster({
        title: "Tạo sơ đồ thất bại",
        description: "Sơ đồ đã được tạo rồi",
        type: "warning",
      });
      return;
    }
    values.localId = v4();
    const updatedDraft = {
      ...draft,
      family: {
        ...draft.family,
        name: values.name,
        description: values.description,
        localId: values.localId,
        lineageType: values.lineageType,
      },
    };
    dispatch(setDraft(updatedDraft));
    Toaster({
      title: "Tạo sơ đồ thành công",
      description: "Hãy tạo thêm thành viên trong sơ đồ",
      type: "success",
      cancel: { label: "OK", onClick: () => {} },
    });
    setOpenState(false);
    reset();
  };
  return (
    <div className={`absolute z-10 ${className}`}>
      <Dialog open={openState} onOpenChange={setOpenState}>
        <DialogContent className={"sm:max-w-sm"}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle className={"text-base sm:text-lg lg:text-xl"}>
                Tạo sơ đồ mới
              </DialogTitle>
              <DialogDescription className={"text-sm sm:text-base"}>
                {draft.family.localId.length !== 0 ? (
                  <p className={"text-red-500"}>Sơ đồ đã được tạo rồi</p>
                ) : (
                  "Điền thông tin sơ đồ vào biểu mẫu dưới đây."
                )}
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <Label
                  htmlFor={"fullName"}
                  className={"text-sm sm:text-base lg:text-base"}
                >
                  Tên sơ đồ
                </Label>
                <Input
                  id={"fullName"}
                  type={"text"}
                  required
                  {...register("name")}
                />
                {errors.name && (
                  <span className={"text-xs text-red-500"}>
                    {errors.name.message}
                  </span>
                )}
              </Field>

              <Field>
                <Label
                  htmlFor={"biography"}
                  className={"text-sm sm:text-base lg:text-base"}
                >
                  Mô tả chung
                </Label>
                <Textarea
                  id={"biography"}
                  className={"resize-none"}
                  {...register("description")}
                />
                {errors.description && (
                  <span className={"text-xs text-red-500"}>
                    {errors.description.message}
                  </span>
                )}
              </Field>

              <Field>
                <Label
                  htmlFor={"lineageType"}
                  className={"text-sm sm:text-base lg:text-base"}
                >
                  Loại sơ đồ
                </Label>
                <Controller
                  name={"lineageType"}
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <SelectTrigger
                        className={"hover:cursor-pointer text-sm sm:text-base"}
                      >
                        <SelectValue placeholder={"Chọn"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem
                            value={"PATRIARCHAL"}
                            className={
                              "hover:cursor-pointer text-sm sm:text-base"
                            }
                          >
                            Phụ hệ
                          </SelectItem>
                          <SelectItem
                            value={"MATRIARCHAL"}
                            className={
                              "hover:cursor-pointer text-sm sm:text-base"
                            }
                          >
                            Mẫu hệ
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
                {errors.lineageType && (
                  <span className={"text-xs text-red-500"}>
                    {errors.lineageType.message}
                  </span>
                )}
              </Field>
            </FieldGroup>
            <DialogFooter className={"pt-2"}>
              <DialogClose asChild>
                <Button
                  type={"button"}
                  variant={"outline"}
                  className={
                    "hover:cursor-pointer text-sm hover:shadow-sm active:scale-[0.98] sm:text-base"
                  }
                >
                  Hủy
                </Button>
              </DialogClose>
              <Button
                type={"submit"}
                disabled={draft.family.localId.length !== 0}
                className={`w-fit flex justify-center items-center gap-2 border border-primary/20 hover:shadow-md active:scale-[0.98] text-sm sm:text-base ${draft.family.localId.length === 0 ? "hover:cursor-pointer" : "hover:cursor-not-allowed"}`}
              >
                Tạo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default NewFamilyForm;

