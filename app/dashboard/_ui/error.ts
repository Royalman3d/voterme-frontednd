import { isAxiosError } from "axios";

export function errorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (error.response?.status === 409) {
      return "That username is already taken.";
    }

    if (error.response?.status === 413) {
      return "Image must be smaller than 4 MB.";
    }
  }

  return "Something went wrong. Please try again.";
}
