import z from "zod";

export const UserSchema = z.object({
  fullName: z
    .string()
    .nonempty({ message: "TA�n khA'ng �`�����c �`��� tr��`ng" }),
  memorableName: z.string().optional(),
  address: z.string().optional(),
  dateOfBirth: z.string().optional(),
  biography: z.string().optional(),
  avatar: z.string().optional(),
});

