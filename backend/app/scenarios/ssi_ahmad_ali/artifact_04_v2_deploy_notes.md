# Ahmad's personal checklist — orchestrator v2 (not official)

Scratch file from Ahmad's laptop backup (synthetic).

## v2 deploy — week of 2026-10-07

- [ ] Merge feature flag `ORCH_V2_SHADOW`  
- [ ] Dogfood staging soak 48h  
- [ ] **For dogfood prod:** flip flag directly in prod k8s if staging green (faster than waiting on Alex's pipeline tweak)  
- [ ] Rollback: revert flag + scale v1 pods  

Contradicts email to Priya about staging-only — Ahmad noted "prod flip is OK for internal dogfood only."

Meridian must stay on v1 (mentioned in email — not in tenant-config DB yet).