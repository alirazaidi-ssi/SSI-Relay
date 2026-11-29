# CoE AI/ML Platform Runbook (DRAFT — outdated)

> Internal Confluence page last edited by Ahmad, 2025-11-02.

## routing {#routing}

Edit `routes.yaml` in the LiteLLM repo. Ahmad validates latency canary in QA before prod.

## eval {#eval}

Pre-release: run `make eval-golden` in **eval-harness**. Blocking failures stop the deploy workflow.

Ahmad maintains grader thresholds in a private spreadsheet (not linked here).

## rag {#rag}

When embedding version changes:

1. Snapshot current index metadata  
2. Run rebuild job `rag-rebuild-all`  
3. Run eval-golden for production copilots  

**Owner:** Ahmad Ali  

*(No deputy listed.)*

## on-call

Platform incidents: see Datadog dashboard `coe-aiml-platform`.  

Escalation: **TBD** — historically Ahmad was paged first.