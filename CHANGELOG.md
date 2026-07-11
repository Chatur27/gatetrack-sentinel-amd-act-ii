# Changelog

## RC2.5.14 — Loop Contract Integrity + Submission Freeze

- Separates blocked prohibited-tool attempts from actual unauthorised execution.
- Reinterprets legacy pre-execution blocks as bounded contract outcomes.
- Adds expandable loop diagnostics to the Feature Test Lab.
- Verifies the read-only local policy context during release checks.
- Freezes functional scope after successful 5/5 live structured-review validation.

## RC2.5.13 — Structured Completion + Evidence List Stability

- Increased the initial Fireworks structured-review output allowance from 520 to 1024 tokens.
- Disabled Qwen reasoning where supported with `reasoning_effort=none`.
- Added one bounded 2048-token retry only when Fireworks returns `finish_reason=length`.
- Preserved native JSON Schema, route guardrails, policy grounding and public-safety validation.
- Rebuilt Audit-ready Export cards with intrinsic height, stable scrollbars and non-moving selection.
- Contained the Feature Test Lab desktop grid to prevent the right readiness panel from leaving the viewport.
- Updated release identity to v1.2.5.13.

## RC2.5.10 — Submission Readability + Provider Status Polish Build

- Increased Submission Evidence inner typography by approximately 10%.
- Removed residual checklist-panel stretching.
- Consolidated provider rejection/fallback telemetry into one compact event card.
- Added short request IDs with a copy action.
- Improved safe acceptance of explicit public final sections and dictionary-form outputs.
- Prevented global horizontal overflow from long runtime identifiers.

## RC2.5.9 — Accepted Review + Evidence Consistency Build

- Repairs safe Fireworks JSON wrappers and conservative plain-text final answers into the bounded public schema.
- Continues to reject prompt echoes, private reasoning, hidden instructions and unsafe raw model output.
- Separates the final narrative source from the provider model that was attempted.
- Corrects policy-reference counts and shows every matched policy in the case outcome.
- Marks rejected provider output with an amber guardrail message instead of a misleading green live-result strip.
- Rewords the low-risk deterministic narrative for professional clarity.
- Restores the verified-provider-proof action to a fixed, slim recording-safe height.

## RC2.5.8 — Narrative Integrity + Final Recording

- Reuses and persists the last Fireworks model that completed a verified probe or accepted review.
- Quarantines HTTP 500/503 candidates and does not retry the same unhealthy model immediately.
- Caps live review model-hopping to a bounded two-candidate plan.
- Treats provider transport success and structured-output acceptance as separate evidence milestones.
- Adds robust local normalisation for fenced JSON, plain text, missing confidence, missing limitations and omitted controlled policy IDs.
- Preserves provider request ID, token usage, latency and executed-model identity when output validation still fails.
- Adds a 60-second terminal boundary, partial-result semantics, client timeout and cancellation for the five-case reliability check.
- Guarantees frontend loading-state cleanup for reliability checks and visitor triage timeouts.
- Removes the Final Asset Checklist progress bar and slightly reduces the verified-provider-proof button.

## RC2.5.4 — Dynamic Serverless Discovery + Responsive UI
- Queries the Fireworks List Models API with `supports_serverless=true`.
- Removes the stale hard-coded DeepSeek V3.1 fallback.
- Labels a model effective only after successful inference.
- Separates provider failure from GateTrack deterministic safety fallback.
- Adds serverless catalogue, attempted-model and selection-source diagnostics.
- Fixes sidebar scrolling, bottom clipping, header overlap and narrow-height responsiveness.
- Balances the Submission Evidence layout and makes runtime claims conditional.


## 1.2.5.3 — AMD Act II Live AMD + Evidence Integrity Build

- Added a Fireworks OpenAI-compatible live review provider with configurable Gemma model support.
- Recorded live request ID, provider response time, endpoint, latency, token usage, attempts and retries.
- Added AMD evidence export schema v2 and proof packet schema v5 with hashed runtime evidence.
- Corrected mock/live/fallback evidence labels and aligned fallback flags with loop terminal states.
- Removed `google_adk_runner` from AMD proof evidence and introduced provider-neutral/Fireworks loop tools.
- Added blocked-case actions for acknowledging a block or escalating a security incident.
- Added demo-data reset and proof-hash UI refresh after export.
- Added final viewport/copy polish and RC2.5.3 regression tests.
- Preserved 30/30 deterministic routing, policy matching, security detection, audit completeness and portable proof verification.

## 0.3.4 — Phase 4.4 live-agent reliability and latency

- Replaced the two-stage model pipeline with one ADK + MCP + Gemini turn.
- Added startup MCP prewarming and same-event-loop connection reuse.
- Disabled Gemini 2.5 Flash thinking for the bounded review task.
- Disabled SDK retries for quota/authentication responses and limited application retries to one transient retry.
- Added a quota/authentication circuit breaker for immediate subsequent fallback.
- Added bounded local JSON repair for fences, aliases, confidence formats and verified policy IDs.
- Preserved attempted latency, MCP traces, failure stage, attempts, retries and repair evidence on fallback.
- Updated the fixed-viewport result card with compact diagnostics.
- Added regression coverage for no-retry quota behaviour, transient retry, local repair, diagnostic preservation and circuit breaking.

## 0.3.3 — Phase 4.3 ADK root-agent mode correction

- Changed both ADK Runner root `LlmAgent` instances from `mode="single_turn"` to `mode="chat"`.
- Preserved the two-stage MCP grounding and schema-formatting architecture.
- Added a regression test that statically verifies every `LlmAgent` passed to the local Runner is configured as a chat-mode root agent.
- Retained deterministic routing, safe fallback, timeout handling, and human authority.

## 0.3.2 — Phase 4.2 ADK/MCP cancellation safety

- Prevented ADK/MCP cancellation and teardown exceptions from surfacing as HTTP 500.
- Added a longer Windows-friendly MCP stdio startup timeout.
- Preserved safe deterministic fallback for timeout, cancellation, MCP connection and provider errors.
- Added regression tests for `asyncio.CancelledError` and nested timeout classification.

## 0.3.1 — Phase 4 ADK compatibility hotfix

- Removed unsupported `timeout` keyword arguments from `LlmAgent` construction for Google ADK 2.3.x.
- Preserved request-level timeout enforcement through `asyncio.wait_for`.
- Added visible fallback-reason diagnostics to the result card.
- Fixed the immediate pre-call fallback that showed `0 MCP calls · 0 ms` despite successful readiness checks.

## 0.3.0 — Phase 4 real ADK + MCP + Gemini integration

- Connected the FastAPI workflow to Google ADK Runner.
- Added a two-stage agent path: MCP-grounded evidence followed by schema-constrained formatting.
- Added real Gemini configuration through environment variables.
- Added structured output, route-lock and controlled policy-ID validation.
- Added timeout, bounded retry and safe deterministic fallback behaviour.
- Added MCP tool-call, model-validation, fallback, provider, latency and token audit evidence.
- Added visible review provenance in the result panel and top bar.
- Added an optional five-case live agent quality evaluation.
- Updated Docker, Windows quick start, requirements and deployment documentation.
- Added Phase 4 regression tests and live MCP tool-discovery verification.

## 0.2.0 — Phase 3.1 stabilisation and viewport redesign

- Rebuilt the frontend as a fixed-height operational workspace with no document-level desktop scrolling.
- Added compact sidebar navigation and page-specific workspace headers.
- Reorganised intake, review, audit, and evaluation into responsive split-pane layouts.
- Replaced browser prompts with an accessible human-decision modal.
- Added automatic queue refresh, audit refresh, latest-case loading, and decision confirmation toasts.
- Added newest-first audit navigation with a dedicated structured-details panel.
- Renamed `case_completed` to `initial_workflow_completed`.
- Added `case_finalised` and `case_status_updated` audit events.
- Added regression tests for approval, rejection, and request-information audit semantics.

## 0.1.0 — Phase 3 starter repository

- Added FastAPI visitor-triage backend and SQLite audit persistence.
- Added deterministic validation, security screening, and transparent risk routing.
- Added fictional read-only policy corpus and MCP server.
- Added Google ADK agent with allowlisted MCP toolset.
- Added human review endpoints and React/Vite interface.
- Added thirty synthetic evaluation cases, scripts, tests, Docker, CI, and documentation.
## 0.1.1 - 2026-06-20

- Replaced environment-specific npm tarball URLs in `frontend/package-lock.json` with the public npm registry for portable installation.


## 1.2.5.3 — Fireworks Connectivity + Demo Integrity Build

- Added an explicit Fireworks live connectivity probe.
- Distinguished key configuration from model callability.
- Added truthful requested/effective model and provider error evidence.
- Treated HTTP 404 as a non-retryable model deployment/callability condition.
- Added one recorded serverless fallback lane without falsely claiming Gemma execution.
- Added duplicate-case submission protection and meaningful human-decision reason validation.
- Upgraded AMD evidence export schema to v3.

## RC2.5.13 — Structured Completion + Evidence List Stability
- Added Fireworks native JSON Schema structured outputs.
- Added exact validator-stage diagnostics and per-case reliability details.
- Added competition-focused market, originality and AMD value messaging.
- Fixed Evidence Pack selection movement, disabled cursor state and Test Lab overflow.
- Added submission copy, judging matrix, video runbook and final asset checklist.
