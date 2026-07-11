# RC2.5.2 Test Checklist

## Mock safety lane

- [ ] Release badge shows RC2.5.2 / v1.2.5.2.
- [ ] Reset demo data removes cases, audit events and loop runs.
- [ ] Guided case routes to escalated review.
- [ ] Unsafe case is blocked before model invocation.
- [ ] Mock AMD export says deterministic demo, not live output.
- [ ] Proof packet schema is v5 and verifies after JSON round-trip.
- [ ] Proof hash appears in Evidence Pack after generation.

## Fireworks live lane

- [ ] `GTS_MODEL_MODE=fireworks` and key are configured.
- [ ] AMD Runtime reports provider available.
- [ ] Guided case records `fireworks_live`.
- [ ] `model_invoked=true` and `live_attempted=true`.
- [ ] Provider request ID is present.
- [ ] Latency is measured.
- [ ] Token usage is attached when returned.
- [ ] `fallback_used=false` for the successful live case.
- [ ] AMD evidence pack and proof runtime evidence agree.

## Final checks

- [ ] 30-case deterministic evaluation passes.
- [ ] `python -m pytest -q` passes.
- [ ] `python scripts/verify_release.py` returns PASS.
- [ ] `npm run build` passes.
- [ ] Docker starts from documented instructions.
