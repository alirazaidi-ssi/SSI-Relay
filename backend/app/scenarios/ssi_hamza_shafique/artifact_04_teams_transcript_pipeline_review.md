# Microsoft Teams — meeting transcript (synthetic, auto-generated)

**Title:** Flywheel — weekly pipeline review  
**Date:** 2026-10-16 15:00–15:45 UTC  
**Participants:** Lena Cho, Hamza Shafique, Marco Ruiz, Divya Patel  

---

**[00:02] Lena Cho:** Agenda: AR batch incident follow-up, staging parity, handoff planning before Hamza's notice period ends.

**[00:04] Hamza Shafique:** Quick recap. Last Tuesday prod was late because CRM delta file landed early and collided with billing ingest. I throttled `max_concurrent_runs` to 1 on prod only. Staging never had the collision so we didn't catch it in pre-prod.

**[00:06] Marco Ruiz:** Can we export prod trigger config to dev on a schedule?

**[00:07] Hamza Shafique:** Possible but nobody prioritized. I can pair once.

**[00:09] Divya Patel:** Finance wants a single doc: owner, SLA, escalation. Who writes it?

**[00:10] Lena Cho:** Hamza, draft skeleton? Marco reviews?

**[00:11] Hamza Shafique:** Sure, but SLA numbers are informal. I negotiate in email.

**[00:14] Divya Patel:** dbt tests on `mart_ar_aging` failed silently in Cloud email — who monitors?

**[00:15] Hamza Shafique:** I do. Marco gets PagerDuty only when ADF parent pipeline fails, not child dbt step.

**[00:18] Lena Cho:** PagerDuty coverage for Hamza PTO?

**[00:19] Hamza Shafique:** Marco is secondary on paper. Realistically pages go to me.

**[00:22] Lena Cho:** Action: document on-call playbook. Hamza — ADF + dbt sections. Marco — escalation contacts?

**[00:24] Marco Ruiz:** I need ADF read access in prod. IT ticket open six weeks.

**[00:28] Hamza Shafique:** Secret rotation for Snowflake SVC account — last done July. Next due November per security email. Steps are copy-paste from my screen recording, not in vault docs.

**[00:32] Lena Cho:** We need that in Key Vault runbook before exit.

**[00:35] Divya Patel:** Legacy snowpipe feed — still required?

**[00:36] Hamza Shafique:** Yes for revenue tie-out until Finance signs off on ADF-only path. Confluence says deprecated but job still scheduled 01:00 UTC.

**[00:41] Lena Cho:** Handoff: start compiling artifact list for SSI Relay upload next week.

**[00:43] Hamza Shafique:** Will dump Slack threads and this recording.

---

*Transcript accuracy: 87% — synthetic demo.*