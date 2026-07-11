# GateTrack Sentinel AMD Act II - Public Repository Notes

This repository is prepared for the AMD Developer Hackathon Act II Unicorn Track submission.

## Safety boundary
- Synthetic data only.
- No real visitor records.
- No credentials, `.env`, API keys, or runtime databases are included.
- AI review is bounded: deterministic validation, security, risk score, policy references and human authority remain authoritative.

## Recommended repository name
`gatetrack-sentinel-amd-act-ii`

## Before pushing
1. Confirm `.env` is not present.
2. Confirm `runtime/` contains only `.gitkeep`.
3. Run `python -m pytest -q`.
4. Run `docker compose up --build` locally.
5. Add final screenshots / demo URL to the README after deployment.
