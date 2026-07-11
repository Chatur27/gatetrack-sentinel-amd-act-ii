# RC2.5.2 — Live AMD + Evidence Integrity Build

RC2.5.2 responds directly to the 0.8-second frame analysis and exported-evidence audit of RC2.5.1.

## Resolved findings

- Adds a live Fireworks/Gemma request path rather than only configuration messaging.
- Adds provider request metadata to the case, AMD export and proof packet.
- Replaces false “validated live output” labels on deterministic runs.
- Aligns `fallback_used` with the `safe_fallback` loop state.
- Removes `google_adk_runner` from AMD-generated loop evidence.
- Makes the AMD evidence pack genuinely distinct through `amd_runtime` and proof summaries.
- Refreshes the proof hash after export.
- Adds clean demo reset to avoid duplicate Taylor Chen records.
- Uses security-specific actions for blocked prompt-injection cases.
- Reduces the remaining viewport/copy issues found in the final RC2.5.1 recording.

## Acceptance gate

The build is ready for final recording only after one exported case shows `execution_mode=fireworks_live`, `model_invoked=true`, a provider request ID, non-zero latency and provider token metadata where available.
