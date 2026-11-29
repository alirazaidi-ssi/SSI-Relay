import { redirect } from "next/navigation";

export default async function LegacyHandoff({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  redirect(`/app/handoffs/${sessionId}`);
}