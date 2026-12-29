import { Metadata } from "next";
import { Suspense } from "react";
import { DashboardLayout } from "./_ui/DashboardLayout";

export const metadata: Metadata = {
  title: "VOTERME | Dashboard",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
