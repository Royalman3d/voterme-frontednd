import { api } from "../client";
import { ProfileUpdateSchema, UserProfileSchema, type ProfileUpdate } from "./types";

export const userApi = {
  getProfile: () =>
    api.get<unknown>("/users/me").then((r) => UserProfileSchema.parse(r.data)),

  updateProfile: (body: ProfileUpdate) =>
    api.patch<unknown>("/users/me", ProfileUpdateSchema.parse(body))
      .then((r) => UserProfileSchema.parse(r.data)),

  getByUsername: (username: string) =>
    api.get<unknown>(`/users/by-username/${encodeURIComponent(username)}`)
      .then((r) => UserProfileSchema.parse(r.data)),

  setAvatar: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<unknown>("/users/me/set-avatar", body)
      .then((r) => UserProfileSchema.parse(r.data));
  },
};
