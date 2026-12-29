import { z } from "zod";

export const UserRoleSchema = z.enum(["publisher", "voter"]);

export const UserProfileSchema = z.object({
  id: z.uuid(),
  created_at: z.string().min(1),
  username: z.string(),
  full_name: z.string(),
  avatar_url: z.string().nullable(),
  avatar_public_id: z.string().nullish().transform((value) => value ?? null),
  role: z.array(UserRoleSchema).min(1),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const ProfileUpdateSchema = z.object({
  username: z.string().trim().min(3).max(50).optional(),
  full_name: z.string().trim().min(1).max(200).optional(),
});
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;

export const UserSchema = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  profile: UserProfileSchema.nullish().transform((value) => value ?? undefined),
});
export type User = z.infer<typeof UserSchema>;
