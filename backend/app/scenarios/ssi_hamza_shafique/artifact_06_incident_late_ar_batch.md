# Incident snippet — PagerDuty + retro notes (synthetic)

**Incident:** PD-88421 — `mart_ar_aging` not refreshed before Finance open  
**Date:** 2026-10-14  
**Duration:** 02:15–08:12 UTC (impact window)  
**Commander:** Hamza Shafique  

## Timeline (excerpt)

| Time (UTC) | Event |
|------------|--------|
| 02:18 | ADF `pl_ingest_billing` success |
| 02:22 | `pl_ingest_crm_delta` **failed** — blob not found |
| 02:25 | Hamza paged; disabled CRM pipeline; continued AR path without delta |
| 06:45 | Finance reports aging report stale |
| 07:10 | Hamza manual dbt run `dbt build -s mart_ar_aging` from laptop IP (exception granted) |
| 08:12 | Mart green; no postmortem doc filed |

## Retro bullets (Hamza, Slack #flywheel-etl)

- Root cause: CRM vendor changed path; **no monitor** on blob arrival.
- Why Marco wasn't paged: child pipeline failure didn't bubble to parent alert rule Hamza configured.
- Action items:
  1. Fix alert chaining — **owner Hamza**
  2. Document manual dbt from laptop — **owner Hamza**
  3. Named backup for AR — **TBD**

## Customer / stakeholder

Finance controller email: "Third late slip in Q3." Requested **written SLA and backup owner** by Oct 31.