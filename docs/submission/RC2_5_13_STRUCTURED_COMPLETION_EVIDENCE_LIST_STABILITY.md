# RC2.5.13 — Structured Completion + Evidence List Stability

## Live completion fix

- Native Fireworks JSON Schema remains enabled.
- Initial public-output budget: 1024 tokens.
- Reasoning suppression: `reasoning_effort=none` where supported.
- Recovery: one bounded retry at 2048 tokens only for `finish_reason=length`.
- If the retry is still truncated, GateTrack records the exact condition and uses deterministic fallback.

## Layout fix

- Audit-ready Export cards use intrinsic 82px minimum height and cannot overlap.
- Selection uses border/inset emphasis only; no scroll-driven horizontal movement.
- Feature Test Lab columns are min-width constrained so the Submission Evidence Centre stays inside the viewport at desktop zoom changes.

## Safety boundary

Route, score, policy grounding and human final authority remain deterministic. Prompt leakage, hidden reasoning, invented policy IDs and route changes are rejected.
