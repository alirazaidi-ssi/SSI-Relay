From: ahmad.ali@ssi-demo.example
To: priya.nair@ssi-demo.example
Subject: Meridian Freight engagement — eval thresholds and v2 note
Date: 2026-10-03

Priya,

Quick notes before next week's client call:

**Meridian Freight** (synthetic client) needs a stricter tool hallucination grader (0.92 min) and only `rate_lookup` + `doc_fetch` tools in prod until change order 14 is signed.

Re **orchestrator-v2**: keep Meridian on v1 for now. For our internal dogfood tenant only, I'll test v2 in **staging** this sprint — no prod traffic for Meridian.

— Ahmad