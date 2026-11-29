# Slack export (synthetic) — #flywheel-etl

## 2026-10-03

**Lena:** @hamza — can we document who covers AR batch if you're on leave? Marco said he's not comfortable with the Python scrubber activity.

**Hamza:** Honestly it's faster if I just flip the ADF trigger back on. Marco knows dbt tests for revenue but not the Key Vault rotation steps.

**Marco:** I can rerun dbt from Cloud UI. ADF dependency chains — no.

**Divya:** Finance asked if `mart_revenue_daily` can move to 06:00 UTC. Who signs off?

**Hamza:** I sign off for Flywheel. Lena approves headcount stuff, not pipelines.

## 2026-10-09

**Hamza:** Heads up — I updated linked service password for `ls_snowflake_prod` in ADF. Did **not** update the Confluence table (still shows 2025-Q1 owner as old contractor).

**Lena:** Please ticket IT for audit trail?

**Hamza:** Will do next sprint. Need to ship AR fix tonight.

**IT-Ops bot:** Reminder: secrets must be rotated via ticket **INFRA-8841** template.

*(Hamza reacted with thumbs up; no ticket link in thread.)*

## 2026-10-15

**Marco:** Staging run looked fine yesterday but prod AR mart was 2h late. Same git commit?

**Hamza:** Staging doesn't use the `max_concurrent_runs` override we set in prod after the July incident. Known gap.

**Lena:** Known gap = handoff item.

## 2026-10-20

**Divya:** Where is the SLA doc for Finance?

**Hamza:** In my OneDrive. I'll move to SharePoint "when things calm down."

*(No follow-up.)*