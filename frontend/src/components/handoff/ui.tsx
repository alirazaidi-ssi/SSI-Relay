import { ReactNode } from "react";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "amber" | "green" | "red" | "brand" | "violet";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-neutral-100 text-neutral-800",
    amber: "bg-amber-50 text-amber-900 border border-amber-200",
    green: "bg-emerald-50 text-emerald-800",
    red: "bg-red-50 text-red-900 border border-red-200",
    brand: "bg-red-600 text-white",
    violet: "bg-neutral-900 text-white",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  disabled,
  variant = "primary",
  className = "",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
}) {
  const base =
    "inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-red-700 text-white hover:bg-red-800 shadow-sm",
    secondary: "bg-white border border-neutral-300 text-neutral-900 hover:bg-neutral-50",
    ghost: "text-neutral-600 hover:bg-neutral-100",
  };
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
  title,
  action,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}) {
  return (
    <section
      className={`rounded-xl border border-neutral-200 bg-white shadow-sm ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">
          {title ? <h2 className="text-sm font-semibold text-neutral-900">{title}</h2> : <span />}
          {action}
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}