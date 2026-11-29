import Image from "next/image";
import Link from "next/link";
import ssiLogo from "@/assets/ssi-logo.png";
import { BRAND } from "@/lib/brand";

const STEPS = [
  {
    n: "01",
    title: "Capture evidence",
    body: "Collect notes, runbooks, and transcripts for the departing employee and their team.",
  },
  {
    n: "02",
    title: "Map the work",
    body: "Agents trace processes, dependencies, and owners so nothing lives only in one person’s head.",
  },
  {
    n: "03",
    title: "Close the gaps",
    body: "Targeted questions surface missing detail; answers flow back into a living handoff record.",
  },
  {
    n: "04",
    title: "Ship the pack",
    body: "Export a structured handover with open risks — ready for successors and managers.",
  },
] as const;

const AGENTS = [
  { name: "Cartographer", role: "Process & dependency map" },
  { name: "Gap Hunter", role: "Missing knowledge & questions" },
  { name: "Resilience Auditor", role: "Continuity & single-point-of-failure risks" },
  { name: "Handover Author", role: "Narrative pack for the successor" },
] as const;

const OUTCOMES = [
  "Evidence library per handoff",
  "Interactive gap inbox",
  "Residual risk register",
  "Exportable handover markdown",
] as const;

export function LandingPage() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-50 border-b border-neutral-800/80 bg-neutral-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Image src={ssiLogo} alt="SSI" width={36} height={36} className="h-9 w-auto" unoptimized />
            <span className="text-sm font-semibold text-white">
              SSI <span className="text-red-500">Relay</span>
            </span>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-neutral-400 sm:flex">
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#agents" className="transition hover:text-white">
              Agents
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 hover:text-white sm:inline"
            >
              Sign in
            </Link>
            <Link
              href="/app/handoffs/new"
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-red-900/30 hover:bg-red-600"
            >
              Start handoff
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-neutral-200 bg-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #e5e5e5 1px, transparent 1px), linear-gradient(to bottom, #e5e5e5 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-red-600/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-800">
              {BRAND.tagline}
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl lg:text-[3.25rem]">
              When someone leaves,{" "}
              <span className="text-red-700">their knowledge shouldn’t.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-600">
              {BRAND.name} is a structured exit handoff workspace for HR, managers, and teams. Upload
              evidence, run an AI pipeline, resolve gaps, and deliver a successor-ready pack — in one
              place.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-neutral-700">
              {OUTCOMES.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-950 text-[10px] text-red-400">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/app/handoffs/new"
                className="rounded-xl bg-red-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-900/25 hover:bg-red-600"
              >
                Create a handoff
              </Link>
              <Link
                href="/app"
                className="rounded-xl border border-neutral-300 bg-white px-6 py-3.5 text-sm font-semibold text-neutral-900 hover:border-neutral-400 hover:bg-neutral-50"
              >
                Open workspace
              </Link>
            </div>
            <p className="mt-6 text-xs text-neutral-500">
              Synthetic demo environment · every employee handoff gets its own workspace
            </p>
          </div>

          <ProductPreview />
        </div>
      </section>

      {/* Problem → solution band */}
      <section className="border-b border-neutral-200 bg-neutral-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:grid-cols-3">
          <ProblemCard
            title="Tribal knowledge walks out the door"
            body="Critical how-tos live in DMs, memory, and stale docs — not in a handoff your team can audit."
          />
          <ProblemCard
            title="Generic checklists miss the context"
            body="One-size exit forms don’t map dependencies, risks, or who picks up each thread."
          />
          <ProblemCard
            title="Successors start from zero"
            body="Without a gap pass and risk review, the first month is firefighting instead of continuity."
          />
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-neutral-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-red-700">Workflow</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
              From last-day chaos to a documented relay
            </h2>
            <p className="mt-3 text-neutral-600">
              Each handoff moves through evidence, analysis, gap resolution, and export — the same
              path your workspace sidebar follows.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <article
                key={step.n}
                className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 transition hover:border-red-200 hover:shadow-md"
              >
                <span className="font-mono text-sm font-bold text-red-700">{step.n}</span>
                <h3 className="mt-3 text-lg font-semibold text-neutral-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Agents */}
      <section id="agents" className="border-b border-neutral-200 bg-neutral-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-red-700">
                Multi-agent pipeline
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
                Specialists for map, gaps, resilience, and narrative
              </h2>
              <p className="mt-3 text-neutral-600">
                Run the analysis stage once evidence is in. Each agent produces structured output you
                can review, not a single blob of text.
              </p>
            </div>
            <Link
              href="/app/handoffs/new"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              Try the pipeline
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {AGENTS.map((agent, i) => (
              <div
                key={agent.name}
                className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-neutral-900">{agent.name}</h3>
                  <p className="mt-0.5 text-sm text-neutral-600">{agent.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="overflow-hidden rounded-3xl bg-neutral-950 px-8 py-14 text-center sm:px-16">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Ready to run your next exit like a product launch?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-neutral-400">
              Name the employee and team, upload what you have, and let {BRAND.name} build the relay
              your organization keeps.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/app/handoffs/new"
                className="rounded-xl bg-red-700 px-8 py-3.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                Start a handoff
              </Link>
              <Link href="/app" className="text-sm font-medium text-neutral-300 hover:text-white">
                Go to workspace →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-neutral-500 sm:flex-row">
          <span>
            {BRAND.name} · {BRAND.tagline}
          </span>
          <span className="text-xs">Demo data only — not for production PII</span>
        </div>
      </footer>
    </div>
  );
}

function ProblemCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-l-2 border-red-600 pl-5">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-red-600/20 via-transparent to-neutral-900/10 blur-2xl" />
      <div
        className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-neutral-900/40"
        aria-hidden
      >
        <div className="flex items-center gap-2 border-b border-neutral-800 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
          <span className="ml-2 text-xs text-neutral-500">app.ssi-relay / handoff workspace</span>
        </div>
        <div className="flex min-h-[320px] text-sm">
          <aside className="w-36 shrink-0 border-r border-neutral-800 bg-black p-3 sm:w-44">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Handoff
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-white">Ahmad Ali</p>
            <nav className="mt-4 space-y-1">
              <PreviewNav active>Overview</PreviewNav>
              <PreviewNav>Evidence</PreviewNav>
              <PreviewNav>Analysis</PreviewNav>
              <PreviewNav>Gaps</PreviewNav>
              <PreviewNav>Handover</PreviewNav>
            </nav>
          </aside>
          <div className="flex-1 bg-neutral-100 p-4 sm:p-5">
            <p className="text-xs text-neutral-500">
              <span className="font-semibold text-neutral-800">CoE AI/ML</span> · Last day Dec 18
            </p>
            <p className="mt-3 text-base font-semibold text-neutral-900">Exit handoff in progress</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
              <PreviewStat label="Evidence" value="14 files" highlight />
              <PreviewStat label="Analysis" value="Complete" />
              <PreviewStat label="Open gaps" value="3" />
              <PreviewStat label="Risks flagged" value="2" />
            </div>
            <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-red-700">
                Latest · Handover Author
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                On-call rotation, model registry access, and Q4 pipeline ownership documented with
                residual SPOF notes…
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewNav({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <div
      className={`rounded-md px-2 py-1.5 text-[11px] font-medium ${
        active
          ? "border-l-2 border-red-600 bg-red-600/10 text-white"
          : "text-neutral-500"
      }`}
    >
      {children}
    </div>
  );
}

function PreviewStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        highlight ? "border-red-200 bg-red-50" : "border-neutral-200 bg-white"
      }`}
    >
      <p className="text-[10px] text-neutral-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-neutral-900">{value}</p>
    </div>
  );
}