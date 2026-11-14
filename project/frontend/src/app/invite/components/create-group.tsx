"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthBanner } from "@/components/auth/auth-banner";
import { Toaster } from "@/components/shared/toast";
import { createGroupFamilyAction } from "@/modules/group-family/group-family.actions";
import { MEMBER_ROLE } from "@/types/enums";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const CreateGroupSchema = z.object({
  name: z
    .string()
    .min(2, "Tên nhóm tối thiểu 2 ký tự")
    .max(60, "Tên nhóm tối đa 60 ký tự"),
});

type CreateGroupValues = z.infer<typeof CreateGroupSchema>;

export function CreateGroup() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateGroupValues>({
    resolver: zodResolver(CreateGroupSchema),
    defaultValues: { name: "" },
  });

  const onSubmit = (values: CreateGroupValues) => {
    startTransition(async () => {
      try {
        const result = (await createGroupFamilyAction({
          name: values.name,
          role: MEMBER_ROLE.OWNER,
        })) as {
          id?: string;
          groupId?: string;
          data?: { id?: string; groupId?: string };
        } | null;
        const groupId =
          result?.id ??
          result?.groupId ??
          result?.data?.id ??
          result?.data?.groupId;
        if (!groupId) {
          const r = result as {
            message?: string;
            errors?: Record<string, string[]>;
          } | null;
          Toaster({
            title: "Tạo nhóm thất bại",
            description: r?.message || "Tạo nhóm thất bại",
            type: "error",
            cancel: { label: "OK", onClick: () => {} },
          });
          return;
        }
        Toaster({
          title: "Tạo nhóm thành công",
          description: "Đang vào cây gia phả...",
          type: "success",
        });
        router.push(`/group?groupId=${groupId}`);
      } catch (err) {
        const e = err as { message?: string };
        Toaster({
          title: "Tạo nhóm thất bại",
          description: e?.message || "Tạo nhóm thất bại",
          type: "error",
          cancel: { label: "OK", onClick: () => {} },
        });
      }
    });
  };

  return (
    <div className={"w-full min-h-screen flex justify-center items-center p-4"}>
      <Card className={"w-full max-w-[34rem]"}>
        <CardHeader>
          <h3 className={"text-lg font-semibold leading-none tracking-tight"}>
            Tạo cây gia phả của bạn
          </h3>
          <CardDescription>
            Bạn sẽ là chủ nhóm và có quyền sửa mọi thứ trong cây
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <AuthBanner tone={"info"}>
                Bạn vào thẳng màn Quản lý gia phả. Thành viên khác chỉ vào được
                sau khi bạn gửi link mời.
              </AuthBanner>
              <Field>
                <Label htmlFor={"name"}>Tên nhóm</Label>
                <Input
                  id={"name"}
                  type={"text"}
                  placeholder={"Tên nhóm"}
                  disabled={isPending}
                  {...register("name")}
                />
                <FieldDescription>
                  Tên này hiện ở đầu thanh bên và trên cây của mọi người. Cây tự
                  lấy tên nhóm — không đặt riêng.
                </FieldDescription>
                {errors.name && (
                  <span className={"text-xs text-red-500"}>
                    {errors.name.message}
                  </span>
                )}
              </Field>
              <Field>
                <Button
                  type={"submit"}
                  disabled={isPending}
                  className={"w-full cursor-pointer"}
                >
                  {isPending ? "Đang tạo..." : "Tạo nhóm và vào cây"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateGroup;
