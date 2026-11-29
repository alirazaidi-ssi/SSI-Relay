import type { HandoffMeta } from "./handoff-meta";
import type { Session } from "./api";

export function sessionToMarkdown(session: Session, meta: HandoffMeta): string {
  const lines: string[] = [
    `# Exit handoff — ${meta.employeeName}`,
    "",
    `**Team:** ${meta.team}  `,
    `**Role:** ${meta.role}  `,
    `**Last day:** ${meta.lastDay}  `,
    `**Generated:** ${new Date().toISOString().slice(0, 10)}`,
    "",
    "---",
    "",
  ];

  if (session.handover?.summary) {
    lines.push("## Summary", "", session.handover.summary, "");
  }

  if (session.handover?.sections?.length) {
    for (const sec of session.handover.sections) {
      lines.push(`## ${sec.title}`, "", sec.body_md, "");
    }
  }

  if (session.gaps.length) {
    lines.push("## Knowledge gaps", "");
    for (const g of session.gaps) {
      lines.push(`### ${g.title} (${g.status}, ${g.severity})`, "", g.description, "");
      if (g.answer) lines.push(`**Captured answer:** ${g.answer}`, "");
    }
  }

  if (session.risks.length) {
    lines.push("## Continuity risks", "");
    for (const r of session.risks) {
      lines.push(`- **${r.title}** (${r.severity}): ${r.description}`);
    }
    const residual = session.handover?.residual_risk_ids ?? [];
    if (residual.length) {
      lines.push("", "**Residual (still open):** " + residual.join(", "));
    }
  }

  lines.push("", "---", "", "*Synthetic demo data — SSI Relay*");
  return lines.join("\n");
}

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}