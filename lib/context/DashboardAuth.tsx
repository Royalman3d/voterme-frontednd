"use client";

import { createContext } from "react";

export type DashboardAuthStatus =
  "checking" | "authenticated" | "signed-out" | "error";

export const DashboardAuthContext = createContext<{
  status: DashboardAuthStatus;
  retry: () => void;
} | null>(null);
