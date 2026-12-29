import { z } from "zod";

export const UploadImageDataSchema = z.object({
  url: z.url(),
  public_id: z.string().min(1),
  format: z.enum(["jpg", "jpeg", "png", "webp"]),
  resource_type: z.literal("image"),
});
export type UploadImageData = z.infer<typeof UploadImageDataSchema>;

export const UploadImageResponseSchema = z.object({
  message: z.string(),
  data: UploadImageDataSchema,
});
export type UploadImageResponse = z.infer<typeof UploadImageResponseSchema>;

export const DeleteImageResponseSchema = z.object({
  message: z.string(),
  data: z.object({ result: z.literal("ok") }),
});
export type DeleteImageResponse = z.infer<typeof DeleteImageResponseSchema>;
