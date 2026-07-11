# GateTrack Sentinel — AMD Act II RC2.5.14 — Loop Contract Integrity + Submission Freeze

**AUREX SICOS Advisory Ltd · GateTrack product line · `RC2.5.13-structured-completion-evidence-list-stability` / `v1.2.5.14`**

GateTrack Sentinel is the human-governed AI control layer within the broader GateTrack product vision. This AMD Developer Hackathon Act II build combines the GateTrack product workflow with Sentinel’s deterministic controls, bounded AI review, audit trail, portable proof packets and an evidence-producing Fireworks/Gemma provider lane.

> Synthetic educational demonstration only. It does not make legal, regulatory, security, immigration, sanctions, AML/CFT or compliance decisions.

## RC2.5.13 structured completion and evidence-list stability

RC2.5.13 keeps the verified Fireworks transport and fixes the final two blockers found during live testing: truncated structured JSON and collapsed evidence-list cards. Live reviews now start with a 1024-token output budget, suppress model reasoning where supported, and receive one bounded 2048-token retry only when `finish_reason=length`.

The Feature Test Lab is also width-contained at browser zoom changes, and Evidence Pack selection no longer shifts or overlaps cards.

## Release lineage

```text
Original GateTrack product vision
        +
Validated GateTrack Sentinel RC2.3.8 proof engine
        +
RC2.5.1 judging/runtime polish
        ↓
RC2.5.13 Structured Completion + Evidence List Stability Build
```

## What RC2.5.13 adds

- Starts bounded Fireworks review generation with `max_tokens=1024`.
- Sends `reasoning_effort=none` where supported so the budget is spent on the public JSON object.
- Retries exactly once at `max_tokens=2048` only after `finish_reason=length`.
- Preserves native Fireworks JSON Schema and deterministic route/policy guardrails.
- Records a precise terminal error if the bounded retry is still truncated.
- Restores readable intrinsic heights to Audit-ready Export cards.
- Removes selection-driven horizontal movement from the Evidence Pack list.
- Contains the Feature Test Lab grid so the right panel remains visible at different desktop zoom levels.
- Preserves the accepted Submission Evidence layout and all public-safety controls.

## Control boundary

```text
Synthetic visitor request
        ↓
Operational validation
        ↓
Pre-model security gate
        ↓
Deterministic score, route and policy selection
        ↓
Fireworks/Gemma bounded narrative OR truthful deterministic fallback
        ↓
Named human authority for consequential outcomes
        ↓
Audit events + loop contracts + evidence export + tamper-evident proof
```

The model cannot alter the deterministic route, risk score, security block, selected policy IDs or final human authority.

## Quick start — mock mode first

```powershell
cd gatetrack-sentinel-amd-act-ii-rc2.5.11-human-decision-validation-live-review-repair
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
python -m backend.main
```

Second terminal:

```powershell
cd frontend
npm ci --registry=https://registry.npmjs.org/
npm run dev
```

Open `http://127.0.0.1:5173`.

Using `python -m pip` avoids accidental installation into the user-level Python environment.

## Fireworks/Gemma live mode

After the mock test passes, edit `.env`:

```env
GTS_MODEL_MODE=fireworks
GTS_MODEL=accounts/fireworks/models/gemma-3-27b-it
FIREWORKS_API_KEY=YOUR_KEY_HERE
FIREWORKS_BASE_URL=https://api.fireworks.ai/inference/v1
FIREWORKS_DYNAMIC_DISCOVERY_ENABLED=true
FIREWORKS_PREFERRED_SERVERLESS_MODEL=
FIREWORKS_TRY_UNDISCOVERED_REQUESTED_MODEL=false
```

Restart the backend. Run the guided Taylor Chen review case, then inspect:

- **AMD + Fireworks runtime** page;
- `/api/amd/status`;
- the downloaded AMD evidence pack;
- the proof packet’s `runtime_evidence` section.

A successful live case should record:

```text
execution_mode: fireworks_live
model_invoked: true
live_attempted: true
fallback_used: false
provider_request_id: <provider value>
latency_ms: <measured value>
token_usage: <provider values>
```

The requested Gemma path remains visible as the innovation lane. For shared serverless connectivity, GateTrack discovers the current catalogue at runtime and only labels the model that actually returns a successful response as effective.

## Hardware evidence boundary

The application can prove that it called the configured Fireworks provider by recording response metadata. It does **not** independently prove the physical GPU identity behind that provider request. Attach AMD Developer Cloud notebook output or provider-console evidence to corroborate the specific AMD GPU lane.

## Docker quick start

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open `http://localhost:5173`.

## Recommended test flow

1. Start in mock mode and select **Reset demo data** in the Test Lab.
2. Run the guided review case and confirm deterministic routing and human review.
3. Run the unsafe case and confirm the model is skipped before inference.
4. Export the AMD evidence pack and proof packet; verify the hash appears in the UI.
5. Switch to Fireworks mode with a valid key and restart the backend.
6. Reset demo data and run the guided review case once.
7. Confirm `fireworks_live`, request ID, latency and token evidence.
8. Run the 30-case deterministic evaluation and automated release checks.
9. Record the final demo in fullscreen at a fixed zoom.

## Automated validation

```powershell
python -m pytest -q
python scripts/run_evaluation.py
python scripts/verify_release.py
cd frontend
npm run build
```

Expected release verification result: `PASS`.

## Main API evidence endpoints

```text
GET    /api/health
GET    /api/amd/status
DELETE /api/demo/reset
GET    /api/exports/cases/{case_id}/amd
GET    /api/proof/{case_id}
GET    /api/proof/{case_id}/verify
POST   /api/proof/verify-portable
```

## Repository boundary

This public hackathon edition excludes AUREX SICOS proprietary methods, client policies, commercial GateTrack production code, real visitor information, biometric data and production screening databases.

## Submission positioning

**Team:** AUREX SICOS  
**Product:** GateTrack Sentinel  
**Track:** AMD Developer Hackathon Act II — Unicorn Track  
**Core claim:** A human-governed compliance intelligence product that turns synthetic operational requests into auditable risk-review evidence while using AMD/Fireworks/Gemma for bounded narrative assistance.

## Licence

Apache License 2.0. See `LICENSE`, `NOTICE` and `docs/IP_BOUNDARY.md`.

## RC2.5.13 Structured Completion + Evidence List Stability

This release uses Fireworks native `json_schema` structured output for bounded supervisor narratives. The deterministic route, score and controlled policy IDs remain authoritative. Exact validator diagnostics are recorded if a live response is rejected, and the deterministic safety fallback remains available.

Submission-ready drafts are under `docs/submission/`.
