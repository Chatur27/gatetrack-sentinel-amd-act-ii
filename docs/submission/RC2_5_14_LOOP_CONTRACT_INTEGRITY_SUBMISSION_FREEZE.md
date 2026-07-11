# RC2.5.14 — Loop Contract Integrity + Submission Freeze

This release freezes product scope after the live Fireworks structured-review path reached 5/5 accepted evaluations.

## Corrections

- Distinguishes prohibited tool attempts blocked before execution from actual unauthorised execution.
- Treats a successfully blocked attempt as a bounded contract outcome.
- Adds expandable loop diagnostics to the Feature Test Lab.
- Permits the internal read-only `local_policy_context` trace used by accepted Fireworks reviews.
- Verifies the local read-only policy corpus during automated checks.
- Preserves live structured review, route locking, grounding validation and deterministic safety fallback.

## Release gate

The required loop control passes only when every run terminates within its contract and actual unauthorised executions equal zero.
