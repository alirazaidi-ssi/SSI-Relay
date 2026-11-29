# Flywheel nightly batch — partial runbook (synthetic)

> Maintainer field: **Hamza Shafique** (last edit 2026-02-11). Status: **incomplete**.

## AR batch (critical path)

| Step | System | Owner listed in Confluence |
|------|--------|----------------------------|
| 1 | ADF `pl_ingest_billing` | Hamza |
| 2 | ADF `pl_ingest_crm_delta` | Hamza |
| 3 | dbt `int_ar_lines` | Hamza |
| 4 | dbt `mart_ar_aging` | *blank* |
| 5 | Great Expectations checkpoint `gx_ar_aging_rowcount` | *blank* |

Trigger: **02:15 UTC** daily. Finance SLA **06:30 UTC** for downstream Power BI.

### If `pl_ingest_billing` fails

1. Open ADF Monitor → filter `pl_ingest_billing`.
2. Check linked service `ls_snowflake_prod` auth — Hamza keeps recovery codes in personal password manager (not in Key Vault runbook).
3. Re-run failed activity only if Hamza said so in past incidents *(informal)*.

## dbt production deploy

```
dbt build --select tag:flywheel_critical --target prod
```

Approval: GitHub PR + Hamza manual trigger in dbt Cloud. **Marco not in dbt Cloud prod workspace.**

## Secret rotation (ADF)

Linked services store Snowflake user `SVC_FLYWHEEL_ETL`. Rotation steps referenced as **"see Hamza's OneNote"** — OneNote link dead (404).

## Rollback

No documented rollback for ADF. Hamza: "restore previous dbt Cloud job artifact from UI history."

## staging vs prod

Staging ADF factory `adf-flywheel-dev` — triggers disabled by default. **Do not assume parity with prod parameters.**