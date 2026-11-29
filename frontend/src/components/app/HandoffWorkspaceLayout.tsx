"use client";

import Link from "next/link";
import { AppShell } from "./AppShell";
import { HandoffSessionProvider, useHandoffContext } from "./HandoffSessionProvider";

function HandoffWorkspaceLayoutInner({ children }: { children: React.ReactNode }) {
  const { sessionId, handoff, loading, error } = useHandoffContext();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Loading handoff…
      </div>
    );
  }

  if (error && !handoff && !loading) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 text-center">
        <h1 className="text-lg font-semibold text-slate-900">Handoff unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link href="/app/handoffs/new" className="mt-6 text-sm font-medium text-red-700 hover:underline">
          Create a new handoff
        </Link>
      </div>
    );
  }

  return <AppShell sessionId={sessionId} handoff={handoff}>{children}</AppShell>;
}

export function HandoffWorkspaceLayout({
  sessionId,
  children,
}: {
  sessionId: string;
  children: React.ReactNode;
}) {
  return (
    <HandoffSessionProvider sessionId={sessionId}>
      <HandoffWorkspaceLayoutInner>{children}</HandoffWorkspaceLayoutInner>
    </HandoffSessionProvider>
  );
}