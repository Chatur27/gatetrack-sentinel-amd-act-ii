# RC2.5.12 — Final Functional Release Candidate

This release fixes the human-authority decision modal exposed during RC2.5.10 testing.

- Browser validation now mirrors the backend evidence-quality rules.
- Repeated-character and placeholder reasons are blocked before an API call.
- FastAPI 422 responses are returned and rendered as readable messages rather than `[object Object]`.
- Safe Fireworks response repair now supports more bounded structured-output shapes while retaining the prompt-leakage and private-reasoning guardrails.
