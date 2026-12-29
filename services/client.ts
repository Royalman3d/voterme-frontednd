import axios, { isAxiosError } from "axios";
import { parseApiError } from "./response";

export const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/v1`;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Only normalize error bodies. Session renewal remains entirely server-side.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response) {
      error.response.data = parseApiError(
        error.response.data,
        error.response.status,
      );
    }
    return Promise.reject(error);
  },
);
