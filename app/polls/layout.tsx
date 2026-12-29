import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "VOTERME | Browse Polls",
};

const PollLayout = ({ children }: { children: React.ReactNode }) => {
  return <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>;
};

export default PollLayout;
