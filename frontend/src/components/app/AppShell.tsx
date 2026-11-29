"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { deleteSession } from "@/lib/api";
import { removeHandoff } from "@/lib/handoff-registry";
import type { HandoffRecord } from "@/lib/handoff-registry";
import { SsiLogo } from "@/components/brand/SsiLogo";
import { BRAND } from "@/lib/brand";

const NAV = [
  { href: "", label: "Overview", match: /\/handoffs\/[^/]+$/ },
  { href: "/evidence", label: "Evidence", match: /\/evidence/ },
  { href: "/analysis", label: "Analysis", match: /\/analysis/ },
  { href: "/gaps", label: "Gap inbox", match: /\/gaps/ },
  { href: "/handover", label: "Handover pack", match: /\/handover/ },
];

export function AppShell({
  sessionId,
  handoff,
  children,
}: {
  sessionId: string;
  handoff: HandoffRecord | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const base = `/app/handoffs/${sessionId}`;

  async function deleteWorkspace() {
    if (
      !window.confirm(
        "Delete this handoff workspace? It will disappear from your list and the server session will be removed.",
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      try {
        await deleteSession(sessionId);
      } catch {
        /* already gone */
      }
      removeHandoff(sessionId);
      router.push("/app");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-neutral-100">
      <aside className="flex w-64 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 text-white">
        <div className="border-b border-neutral-800 px-5 py-5">
          <SsiLogo href="/app" />
          <p className="mt-3 text-[10px] uppercase tracking-wider text-neutral-500">{BRAND.tagline}</p>
          <p className="mt-2 truncate text-sm font-semibold text-white">
            {handoff?.employeeName ?? "Handoff"}
          </p>
          <p className="truncate text-xs text-neutral-400">{handoff?.role}</p>
        </div>
        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {NAV.map((item) => {
            const href = `${base}${item.href}`;
            const active = item.href === "" ? pathname === base : item.match.test(pathname);
            return (
              <Link
                key={item.href}
                href={href}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border-l-2 border-red-600 bg-red-600/10 text-white"
                    : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 border-t border-neutral-800 p-4">
          <p className="text-xs text-neutral-500">
            {BRAND.name} · Session in API memory — export when done.
          </p>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void deleteWorkspace()}
            className="w-full rounded-lg border border-neutral-700 px-3 py-2 text-xs font-medium text-neutral-400 transition hover:border-red-800 hover:text-red-400 disabled:opacity-50"
          >
            Delete workspace
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-neutral-200 bg-white px-8 py-4">
          <p className="text-xs text-neutral-600">
            <span className="font-semibold text-neutral-900">
              {handoff?.team?.trim() ? handoff.team : "Team not set"}
            </span>
            {handoff?.lastDay ? ` · Last day ${handoff.lastDay}` : ""}
          </p>
        </header>
        <main className="flex-1 px-8 py-8">{children}</main>
      </div>
    </div>
  );
}