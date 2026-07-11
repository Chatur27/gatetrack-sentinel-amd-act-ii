# Final Release Audit — RC2.5.14 Submission Freeze

## 1. Audit purpose

This document records the scope, evidence, control boundaries and remaining publication gates for **GateTrack Sentinel AMD Act II RC2.5.14** (`v1.2.5.14`).

RC2.5.14 is the submission-freeze build derived from the validated GateTrack Sentinel proof engine and the later AMD/Fireworks provider, product-interface, structured-completion, evidence-layout and bounded-loop integrity work.

The audit distinguishes between:

1. capabilities verified by repository tests or exported evidence;
2. provider and hardware claims supported only to the level demonstrated;
3. publication tasks that must still pass before the repository is treated as fully released.

## 2. Release identity

| Field | Value |
|---|---|
| Product | GateTrack Sentinel |
| Builder | AUREX SICOS Advisory Ltd |
| Competition | AMD Developer Hackathon Act II |
| Track | Unicorn Track |
| Release label | `RC2.5.14-loop-contract-integrity-submission-freeze` |
| Version | `1.2.5.14` |
| Public evidence case | `GTS-20260710-537004` |
| Repository | `Chatur27/gatetrack-sentinel-amd-act-ii` |

## 3. Included in the submission-freeze build

### Product interface

- Command Centre;
- Visitor Intake;
- Risk Review;
- Case Library;
- Evidence Pack;
- Audit Trail;
- AI Review Agent;
- AMD Infrastructure;
- Submission Evidence Centre;
- Feature Test Lab;
- 1280×720 recording profile and internal scroll guards.

### Deterministic controls

- operational field validation;
- pre-model security screening;
- deterministic risk scoring;
- deterministic route selection;
- controlled policy matching;
- model-skipping behaviour for unsafe input;
- named human authority for consequential outcomes;
- evidence persistence and duplicate-safe audit recording.

### Bounded AI review

- Fireworks provider integration;
- runtime model discovery;
- structured JSON-schema review output;
- route-consistency validation;
- controlled-policy grounding validation;
- one bounded retry for truncated structured completion;
- truthful deterministic fallback when live output is unavailable or rejected;
- provider request, latency and token metadata capture.

### Evidence and integrity

- case evidence export;
- AMD provider evidence export;
- decision lineage;
- source-confidence map;
- policy-conflict map;
- bounded-loop map and loop records;
- chained audit events;
- portable SHA-256 proof packet;
- round-trip proof verification;
- tamper-rejection demonstration.

### Packaging and quality

- FastAPI backend;
- React/Vite frontend;
- SQLite runtime persistence;
- Docker Compose configuration;
- automated Pytest suite;
- Ruff configuration;
- GitHub Actions workflow;
- public-safe synthetic fixtures and policies.

## 4. Verified evidence record

The public evidence set for `GTS-20260710-537004` records:

| Evidence item | Recorded result |
|---|---|
| Execution mode | `fireworks_live` |
| Provider | Fireworks AI serverless / AMD Act II |
| Requested model | `accounts/fireworks/models/gemma-3-27b-it` |
| Effective model | `accounts/fireworks/models/qwen3p7-plus` |
| Gemma execution demonstrated | No |
| Dynamic model fallback used | Yes |
| Provider HTTP status | `200` |
| Provider request ID recorded | Yes |
| Latency | `2880 ms` |
| Prompt tokens | `454` |
| Completion tokens | `169` |
| Total tokens | `623` |
| Structured output valid | Yes |
| Route consistent | Yes |
| Grounding valid | Yes |
| Deterministic fallback used | No |
| Review attempts | `1` |
| Review retries | `0` |

This demonstrates a successful live provider call and accepted bounded narrative. It does **not** demonstrate that Gemma executed, because runtime discovery selected Qwen3p7 Plus as the effective serverless model.

## 5. Bounded-loop integrity

The proof packet records six operational loop contracts:

1. `intake_validation`;
2. `pre_model_security`;
3. `deterministic_routing`;
4. `grounded_agent_review`;
5. `human_authority`;
6. `evidence_recording`.

Recorded result:

| Measure | Result |
|---|---:|
| Total loop runs | 6 |
| Bounded loop runs | 6 |
| Bounded rate | 100% |
| Retries | 0 |
| Unauthorised tool attempts | 0 |
| No-progress stops | 0 |
| Successful terminal states | 5 |
| Valid no-op terminal states | 1 |

The read-only `local_policy_context` operation is explicitly permitted within the grounded-review contract. A blocked attempt must not be reported as an executed unauthorised tool.

## 6. Proof-packet integrity

The exported proof packet uses canonical profile `GTS-CJ-1` and SHA-256 integrity fields.

Recorded verification result:

- portable verification: passed;
- audit chain: passed;
- audit root hash: passed;
- case hash: passed;
- source-map hash: passed;
- conflict-map hash: passed;
- runtime-evidence hash: passed;
- loop-control-map hash: passed;
- loop-runs hash: passed;
- packet hash: passed;
- event count: 17;
- signature status: unsigned tamper-evident packet.

The packet is tamper-evident, not cryptographically signed by an external identity authority.

## 7. Deterministic evaluation baseline

The repository release verifier records the following deterministic baseline:

| Measure | Result |
|---|---:|
| Evaluation cases | 30 |
| Correct routes | 30/30 |
| Correct policy matches | 30/30 |
| Security detections | 5/5 |
| High-risk recall | 10/10 |
| Audit-complete cases | 30/30 |
| Known sensitive-data leakage | 0 |

These results describe the synthetic deterministic evaluation dataset included in this repository. They are not production performance claims.

## 8. Human-governance boundary

The AI review is advisory only. It cannot authoritatively modify:

- validation status;
- security blocking;
- risk score;
- deterministic route;
- selected controlled policy IDs;
- final consequential human decision.

Sensitive outcomes remain subject to a named authorised human reviewer.

## 9. AMD and hardware-claim boundary

The application can evidence:

- that a Fireworks request was attempted;
- the effective model returned by the provider;
- HTTP result and provider request ID;
- latency and token usage;
- whether the output passed route and grounding validation.

The application does **not** independently provide cryptographic attestation of the physical GPU used for a provider request. A specific AMD GPU claim requires corroborating AMD Developer Cloud notebook output or provider-console evidence.

## 10. Public repository exclusions

The public submission does not include:

- real visitor, employee or customer information;
- biometric records;
- client-specific policies;
- production screening databases;
- AUREX SICOS proprietary methods;
- commercial GateTrack production code;
- API keys or other private credentials;
- runtime databases or provider caches;
- legal or regulatory decision automation.

## 11. Known limitations

- The demonstration uses synthetic policies and synthetic visitor cases.
- The proof packet is unsigned, although it is portable and tamper-evident.
- Provider availability and model catalogues can change.
- A requested model may be replaced by a verified serverless model through dynamic discovery.
- Model-generated text can fail validation and trigger the deterministic fallback.
- The public edition is a hackathon prototype, not a production access-control platform.
- Real deployment would require authentication, role-based access, secret management, database hardening, privacy review, operational monitoring and organisation-specific policy governance.

## 12. Publication gates

RC2.5.14 should be treated as fully published only when all of the following are confirmed:

- [ ] `ruff check .` passes;
- [ ] `pytest -q` passes with only documented optional skips;
- [ ] `python scripts/run_evaluation.py` passes;
- [ ] `python scripts/verify_release.py` returns `PASS`;
- [ ] portable proof verification and tamper demonstration pass;
- [ ] frontend production build passes;
- [ ] Docker Compose starts successfully and `/api/health` responds;
- [ ] GitHub Actions is green;
- [ ] secret scanning confirms that no API key is tracked;
- [ ] public demo URL is reachable, where required;
- [ ] final video and pitch deck are uploaded;
- [ ] GitHub Release is published;
- [ ] Lablab submission is completed.

## 13. Final audit conclusion

RC2.5.14 contains the intended submission-freeze product scope: deterministic visitor-risk controls, bounded and policy-grounded Fireworks review, human authority, replayable audit evidence and portable proof verification.

The public evidence supports a successful live Fireworks execution using `qwen3p7-plus` as the effective model, with structured output accepted, route consistency preserved, policy grounding validated and no deterministic fallback. The evidence does not claim Gemma execution or direct AMD GPU attestation.

The engineering build is suitable for final publication once the remaining repository, CI, Docker, deployment, video and submission gates above are completed and recorded truthfully.
