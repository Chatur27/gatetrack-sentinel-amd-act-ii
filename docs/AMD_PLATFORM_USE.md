# AMD Act II Platform Use — RC2.5.8

## Product boundary

GateTrack Sentinel is developed by AUREX SICOS Advisory Ltd as part of the GateTrack product line. This public hackathon build uses synthetic data only.

## Meaningful runtime use

GateTrack’s deterministic controls execute first: validation, pre-model security detection, risk scoring, route selection and controlled policy selection. In `GTS_MODEL_MODE=fireworks`, the backend then calls the Fireworks OpenAI-compatible chat-completions endpoint so a configured Gemma model can draft a bounded review narrative.

The model may explain the locked evidence but cannot alter the score, route, security status, policy identifiers or human-authority requirement.

## Live configuration

```env
GTS_MODEL_MODE=fireworks
GTS_MODEL=accounts/fireworks/models/gemma-3-27b-it
FIREWORKS_BASE_URL=https://api.fireworks.ai/inference/v1
FIREWORKS_API_KEY=YOUR_KEY_HERE
```

The exact model string remains configurable because account and hackathon model access may vary.

## Evidence produced by a successful live review

- provider and configured model;
- provider request ID;
- provider response creation timestamp when available;
- runtime endpoint and platform label;
- measured latency;
- prompt/completion/total token usage when returned;
- attempt and retry counts;
- fallback status and reason;
- proof-packet runtime hash.

This evidence is exposed through `/api/amd/status`, the AMD + Fireworks Runtime screen, the AMD evidence pack and proof packet schema v5.

## Honest fallback

If the key, quota, network, provider response or output validation fails, GateTrack uses a deterministic fallback only when enabled. The evidence explicitly records the live attempt, fallback reason and resulting deterministic output. A fallback is never labelled as validated live output.

## Hardware attestation boundary

Provider metadata demonstrates execution through the configured Fireworks API lane. The application does not independently attest the physical GPU behind the provider. Final submission evidence should therefore also include AMD Developer Cloud notebook output or provider-console evidence identifying the AMD platform used.
