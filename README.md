# GateTrack Sentinel — AMD Act II RC2.5.14

**Loop Contract Integrity + Submission Freeze**  
**AUREX SICOS Advisory Ltd · GateTrack product line · `RC2.5.14-loop-contract-integrity-submission-freeze` · `v1.2.5.14`**

![GateTrack Sentinel AMD Act II](docs/assets/submission/cover.png)

## Live demonstration

- **Public application:** https://gatetrack-sentinel-amd-act-ii-plum.vercel.app
- **Public API:** https://gatetrack-sentinel-api.onrender.com
- **Health endpoint:** https://gatetrack-sentinel-api.onrender.com/api/health

The public deployment uses synthetic demonstration data only. The hosted database may reset during service restarts or redeployments.

GateTrack Sentinel is a human-governed AI control and evidence layer for operational visitor-risk workflows. This AMD Developer Hackathon Act II build combines deterministic validation, security screening, risk routing, read-only policy grounding, bounded Fireworks AI review, human authority, audit trails, loop contracts and portable tamper-evident proof packets.

> **Public-safe synthetic demonstration only.** This repository does not contain real visitor data, biometric data, client policies or production screening databases. It does not make legal, regulatory, security, immigration, sanctions, AML/CFT or compliance decisions.

## Submission release

RC2.5.14 is the submission-freeze build. It preserves the structured-completion and Evidence Pack stability work introduced in RC2.5.13 and adds the final execution-governance corrections:

- permitted read-only policy context is recorded correctly within the grounded-review loop contract;
- blocked tool attempts are distinguished from actual unauthorised executions;
- all operational stages expose bounded goals, permitted tools, verification outcomes and stop reasons;
- policy readiness is checked against the controlled local corpus;
- Fireworks structured-review output remains advisory and cannot alter the deterministic route;
- the 1280×720 recording profile and internal scroll guards are preserved for the final demonstration.

## Verified evidence snapshot

The public evidence bundle under [`artifacts/evidence/GTS-20260710-537004`](artifacts/evidence/GTS-20260710-537004) records a successful synthetic routine case with:

- live Fireworks provider execution;
- effective model `accounts/fireworks/models/qwen3p7-plus`;
- requested Gemma path retained as the requested model, but not claimed as executed;
- HTTP `200` provider response;
- structured output accepted;
- deterministic route consistency verified;
- policy grounding verified against `VP-1.1`;
- no deterministic fallback;
- six bounded loop records;
- zero unauthorised tool attempts;
- portable SHA-256 proof verification.

The application records provider execution metadata. It does **not** independently attest the physical GPU identity behind the provider request. Specific AMD hardware evidence must be corroborated with AMD Developer Cloud or provider-console evidence.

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
Read-only controlled policy context
        ↓
Bounded Fireworks structured narrative
        OR truthful deterministic fallback
        ↓
Named human authority for consequential outcomes
        ↓
Audit events + loop contracts + evidence export + proof packet
```

The model cannot change the deterministic risk score, route, security block, selected policy IDs or final human authority.

## Product workspaces

The frontend includes:

- Command Centre;
- Visitor Intake;
- Risk Review;
- Case Library;
- Evidence Pack;
- Audit Trail;
- AI Review Agent;
- AMD Infrastructure;
- Submission Evidence Centre;
- Feature Test Lab.

## Technology

- **Backend:** Python 3.12, FastAPI, Pydantic, SQLite
- **Frontend:** React, Vite
- **AI provider:** Fireworks AI serverless inference with dynamic model discovery
- **Policy access:** controlled read-only local context and optional MCP adapter
- **Evidence:** JSON exports, bounded-loop records and portable SHA-256 proof packets
- **Packaging:** Docker Compose
- **Quality:** Pytest, Ruff and GitHub Actions

## Quick start — local mock mode

### 1. Clone and enter the repository

```powershell
git clone https://github.com/Chatur27/gatetrack-sentinel-amd-act-ii.git
cd gatetrack-sentinel-amd-act-ii
```

### 2. Create the Python environment

```powershell
py -3.12 -m venv .venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
```

### 3. Create the local environment file

```powershell
Copy-Item .env.example .env
```

The default template uses deterministic mock mode and does not require an API key.

### 4. Start the backend

```powershell
python -m backend.main
```

### 5. Start the frontend in a second terminal

```powershell
cd frontend
npm ci --registry=https://registry.npmjs.org/
npm run dev
```

Open `http://127.0.0.1:5173`.

## Fireworks live mode

After mock-mode verification, edit `.env`:

```env
GTS_MODEL_MODE=fireworks
GTS_MODEL=accounts/fireworks/models/gemma-3-27b-it
FIREWORKS_API_KEY=YOUR_PRIVATE_KEY
FIREWORKS_BASE_URL=https://api.fireworks.ai/inference/v1
FIREWORKS_DYNAMIC_DISCOVERY_ENABLED=true
FIREWORKS_PREFERRED_SERVERLESS_MODEL=
FIREWORKS_TRY_UNDISCOVERED_REQUESTED_MODEL=false
```

Restart the backend. GateTrack will retain the requested model for traceability while dynamically selecting only a serverless model that successfully responds. The UI and exported evidence report the effective model truthfully.

Never commit `.env`, API keys, runtime databases or provider caches.

## Docker quick start

```powershell
Copy-Item .env.example .env
docker compose up --build -d
docker compose ps
```

Open `http://localhost:5173` and verify the backend:

```powershell
Invoke-RestMethod "http://localhost:8000/api/health"
```

Stop the stack:

```powershell
docker compose down
```

## Recommended verification flow

```powershell
ruff check .
pytest -q
python .\scripts\run_evaluation.py
python .\scripts\verify_release.py
python .\scripts\verify_proof_packet.py `
  ".\artifacts\evidence\GTS-20260710-537004\proof-packet.json" `
  --tamper-demo

Push-Location .\frontend
npm ci
npm run build
Pop-Location
```

Required publication gates:

- Ruff passes with no errors;
- Pytest passes, with only documented optional skips;
- deterministic evaluation passes;
- release verifier returns `PASS`;
- portable proof verification passes;
- frontend production build succeeds;
- Docker health check succeeds;
- no secrets are tracked.

## Main API endpoints

```text
GET    /api/health
GET    /api/amd/status
DELETE /api/demo/reset
GET    /api/exports/cases/{case_id}/amd
GET    /api/proof/{case_id}
GET    /api/proof/{case_id}/verify
POST   /api/proof/verify-portable
```

## Submission assets

- [Pitch deck PDF](docs/assets/submission/GateTrack_Sentinel_AMD_ActII_Pitch_Deck.pdf)
- [Cover image](docs/assets/submission/cover.png)
- [Verified evidence exports](artifacts/evidence/GTS-20260710-537004)
- [Lablab submission copy](docs/submission/LABLAB_SUBMISSION_COPY.md)
- [Final video runbook](docs/submission/FINAL_VIDEO_RUNBOOK.md)
- [Judging criteria matrix](docs/submission/JUDGING_CRITERIA_MATRIX.md)
- [Final asset checklist](docs/submission/FINAL_ASSET_CHECKLIST.md)
- [RC2.5.14 release notes](docs/submission/RC2_5_14_LOOP_CONTRACT_INTEGRITY_SUBMISSION_FREEZE.md)

## Repository boundary

This public hackathon edition excludes:

- AUREX SICOS proprietary methods;
- commercial GateTrack production code;
- client-specific policies and configurations;
- real visitor or employee records;
- biometric data;
- production screening databases;
- private credentials and provider secrets.

## Submission positioning

- **Builder:** AUREX SICOS Advisory Ltd
- **Product:** GateTrack Sentinel
- **Track:** AMD Developer Hackathon Act II — Unicorn Track
- **Core claim:** Human-governed compliance intelligence that converts synthetic operational requests into replayable risk-review evidence while restricting AI to a bounded, policy-grounded advisory role.

## Licence

Apache License 2.0. See [`LICENSE`](LICENSE), [`NOTICE`](NOTICE) and [`docs/IP_BOUNDARY.md`](docs/IP_BOUNDARY.md).
