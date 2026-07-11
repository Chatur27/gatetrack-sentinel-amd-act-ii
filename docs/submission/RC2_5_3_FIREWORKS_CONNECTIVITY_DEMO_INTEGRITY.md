# RC2.5.3 — Fireworks Connectivity + Demo Integrity Build

## Why this release exists

RC2.5.2 correctly attempted live Fireworks inference but received HTTP 404 for
`accounts/fireworks/models/gemma-3-27b-it`. The OpenAI-compatible API endpoint was correct.
The selected Gemma catalogue model is a deploy-on-demand model rather than a shared-serverless
model, so catalogue existence did not prove endpoint callability.

## Changes

- Added `POST /api/amd/probe` and a **Test live connection** control.
- Separated API-key configuration from verified model callability.
- Classified HTTP 404 as `model_not_found_or_not_deployed` and stopped pointless retries.
- Added one explicit serverless fallback model lane.
- Records requested model, effective model, model fallback reason, HTTP status and sanitized error.
- Claims Gemma execution only when the effective model is Gemma.
- Upgraded AMD evidence export to `gatetrack-sentinel-amd-evidence-v3`.
- Added duplicate-run protection to Visitor Intake.
- Rejects weak human-decision reasons such as `hhh`, `THREAT`, repeated text or placeholders.
- Preserves deterministic routing, pre-model security, human authority and proof verification.

## Truthful interpretation

A successful serverless fallback proves Fireworks inference and produces provider metadata.
It does not prove Gemma execution. Gemma bonus evidence requires either a callable Gemma
on-demand deployment or a separately documented Gemma run on AMD Developer Cloud.
