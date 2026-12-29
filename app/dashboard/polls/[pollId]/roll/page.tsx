import { notFound, redirect } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ pollId: string }>;
}) {
  const { pollId } = await params;
  if (!/^\d+$/.test(pollId)) notFound();
  redirect(`/dashboard/polls/${pollId}#voter-roll`);
}
