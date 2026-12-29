import { useMutation } from "@tanstack/react-query";
import { uploadApi } from "./routes";

export const useUploadImage = () => {
  return useMutation({
    mutationFn: (file: File) => uploadApi.upload(file),
  });
};

export const useDeleteImage = () => {
  return useMutation({
    mutationFn: (publicId: string) => uploadApi.delete(publicId),
  });
};