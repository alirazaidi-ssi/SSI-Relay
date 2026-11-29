import { Badge } from "./ui";

export function WhatChangedBanner({
  items,
}: {
  items: string[];
}) {
  if (!items.length) return null;

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">What changed</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <Badge key={item} tone="green">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}