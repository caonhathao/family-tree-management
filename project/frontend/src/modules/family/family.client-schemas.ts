import { LINEAGE_TYPE } from "@/types/enums";
import z from "zod";

export const FamilySchema = z.object({
  localId: z.string(),
  name: z.string().nonempty({ message: "Thiếu tên gia đình" }),
  description: z.string().optional(),
  lineageType: z.enum(LINEAGE_TYPE, { message: "Thiếu loại gia đình" }),
});

export const memberFormSchema = z.object({
  fullName: z.string().min(1, "Nhập họ tên"),
  gender: z.string().optional(),
  dateOfBirth: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "Ngày sinh không hợp lệ",
    ),
  dateOfDeath: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "Ngày mất không hợp lệ",
    ),
  isAlive: z.boolean().optional(),
  biography: z.string().optional(),
  fatherId: z.string().optional(),
  motherId: z.string().optional(),
  mediaId: z.string().optional(),
});

