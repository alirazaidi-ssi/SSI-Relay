# Confluence export (synthetic) — page_id 4829103

**Title:** Legacy Snowpipe ingestion (DEPRECATED)  
**Space:** FLYWHEEL  
**Last updated:** 2024-08-19 by *contractor (account deactivated)*  
**Owner metadata:** *empty*

## Summary

Snowpipe loads `raw_legacy_billing` from Azure blob `billing-legacy-archive`.

> **Banner on page:** DEPRECATED — replaced by ADF `pl_ingest_billing`.

## Scheduling (stale)

| Environment | Job | Schedule | Maintainer |
|-------------|-----|----------|------------|
| prod | `snowpipe_billing_v1` | 01:00 UTC | Hamza (handwritten margin note in wiki export) |
| prod | ADF `pl_ingest_billing` | 02:15 UTC | Hamza |

Both still run. Finance reconciliation spreadsheet (2025-Q3) references **snowpipe row counts**.

## Known issues

- JSON lines with unescaped quotes — fixed by ADF Python activity `fix_json_lines` (undocumented in this page).
- No dbt source test on `raw_legacy_billing` freshness.

## Decommission checklist

- [ ] Finance sign-off  
- [ ] Retire snowpipe schedule  
- [ ] Update `mart_revenue_daily` lineage diagram  

*Checklist untouched since 2024.*

## Comments

**Hamza (2026-06-01):** Still running. Don't delete without Finance.

**Lena (2026-06-02):** Add to handoff risks.