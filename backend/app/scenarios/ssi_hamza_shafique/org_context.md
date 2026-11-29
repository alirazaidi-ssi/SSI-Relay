# SSI — Flywheel data engineering (synthetic)

**Fictional demo data** for SSI Relay. Hamza Shafique is departing **team Flywheel**, which builds and operates **batch ETL** into the corporate Snowflake lakehouse.

## Flywheel team

| Name | Role | Notes |
|------|------|--------|
| Hamza Shafique | Senior Software Engineer, Flywheel | Primary owner of ADF orchestration + dbt marts; last day in 4 weeks |
| Lena Cho | Engineering Manager, Flywheel | Roadmap and hiring; does not operate nightly jobs |
| Marco Ruiz | Software Engineer | Dashboard APIs; limited dbt exposure |
| Divya Patel | Data Analyst (embedded) | Defines business logic for `mart_revenue_daily` |
| IT-Ops (shared) | Platform | Snowflake roles, Key Vault — ticket-based |

## Systems (ETL estate)

| System | Purpose |
|--------|---------|
| **Azure Data Factory (ADF)** `adf-flywheel-prod` | Schedules ingestion from CRM, billing, product telemetry |
| **dbt Cloud** project `flywheel_lake` | Transform layers: `staging_*`, `intermediate_*`, `mart_*` |
| **Snowflake** WH `WH_FLYWHEEL_ETL` | Execution; Hamza tuned warehouse auto-suspend |
| **Azure Key Vault** `kv-flywheel` | Linked services secrets for ADF |
| **Great Expectations** (partial) | Only on `mart_revenue_daily`; other marts ad hoc |
| **PagerDuty** service `flywheel-batch` | Hamza + Marco on rotation; Hamza receives most pages |

## Scope Hamza personally built

- End-to-end **Account Receivable (AR) nightly batch** — ADF pipelines `pl_ingest_billing` → dbt `int_ar_lines` → `mart_ar_aging`
- **Revenue recognition** mart used by Finance; SLA **06:30 UTC** weekdays
- Custom **Python activity** in ADF for malformed JSON from legacy `snowpipe` feed (deprecated but still running)

## Known pain (pre-handoff)

- Confluence pages for Flywheel last updated **2024**; contradict Slack about who approves dbt prod runs.
- Finance escalations go to Hamza directly on Teams when marts are late — no published SLA matrix.
- Staging environment **does not mirror** prod ADF trigger parameters (discovered during a false “green” deploy).