import { api } from "../client";
import { DeleteImageResponseSchema, UploadImageResponseSchema } from "./types";

export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return api.post<unknown>("/utility/uploads", formData)
      .then((r) => UploadImageResponseSchema.parse(r.data));
  },

  delete: (publicId: string) =>
    api.delete<unknown>(
      `/utility/uploads/${publicId.split("/").map(encodeURIComponent).join("/")}`,
    ).then((r) => DeleteImageResponseSchema.parse(r.data)),
};
