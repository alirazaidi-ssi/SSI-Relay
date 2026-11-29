From: hamza.shafique@ssi-demo.example
To: divya.patel@ssi-demo.example; lena.cho@ssi-demo.example
Cc: finance-controllers@ssi-demo.example
Subject: RE: mart_revenue_daily logic change for Oct close
Date: Thu, 9 Oct 2026 14:22:00 +0000

Divya,

I'll fold the new deferral flag into `int_revenue_events` this week. Tests:

- Existing `assert_revenue_no_null_keys` — I'll extend locally.
- **No one else** has prod dbt access to run the full suite; Marco can run dev only.

For the email Finance sent on SLA: we target **06:30 UTC** but that's not contractual. I usually tell them ~07:00 when Snowflake is busy. We should publish something official — I don't have a template.

Keys / pivots:

- `mart_revenue_daily` still depends on legacy **snowpipe** landing `raw_legacy_billing` (see confluence stub). I intend to retire it after Q4 but Finance still reconciles against it.
- If snowpipe skips rows, I manually run the Python activity `fix_json_lines` — parameters are in ADF comment on activity #4.

I'm out next Friday afternoon; if batch slips, page me.

— Hamza

---

From: finance-controllers@ssi-demo.example
To: hamza.shafique@ssi-demo.example
Subject: RE: mart_revenue_daily logic change for Oct close
Date: Thu, 9 Oct 2026 16:05:00 +0000

Hamza,

Please confirm **named backup** for month-end in writing. Audit asked.

---

From: hamza.shafique@ssi-demo.example
To: finance-controllers@ssi-demo.example
Subject: RE: mart_revenue_daily logic change for Oct close
Date: Thu, 9 Oct 2026 16:41:00 +0000

We'll sort backup with Lena — Flywheel is short-staffed. Pipeline won't change before close.

— Hamza