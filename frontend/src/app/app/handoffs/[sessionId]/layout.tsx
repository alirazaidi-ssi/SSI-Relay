import { HandoffWorkspaceLayout } from "@/components/app/HandoffWorkspaceLayout";

export default async function HandoffLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <HandoffWorkspaceLayout sessionId={sessionId}>{children}</HandoffWorkspaceLayout>;
}