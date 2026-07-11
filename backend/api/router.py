from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, Request

from backend.schemas import (
    CaseRecord,
    LoopTestRequest,
    ReplayRequest,
    ReviewDecision,
    ReviewDecisionInput,
    VisitorRequest,
)
from backend.services.agent_evaluation import run_agent_evaluation
from backend.services.evaluation import run_evaluation
from backend.services.proof import REPLAY_SCENARIOS, verify_after_json_round_trip
from backend.services.system_check import run_system_check
from backend.services.workflow import WorkflowService
from backend.version import APP_VERSION, RELEASE_LABEL, RELEASE_NAME

router = APIRouter(prefix="/api")


def service_from(request: Request) -> WorkflowService:
    return request.app.state.workflow_service


@router.get("/health")
def health(request: Request) -> dict:
    settings = request.app.state.settings
    reviewer = request.app.state.review_provider
    return {
        "status": "ok",
        "service": "GateTrack Sentinel",
        "version": APP_VERSION,
        "release": RELEASE_LABEL,
        "release_name": RELEASE_NAME,
        "environment": settings.environment,
        "model_mode": settings.model_mode,
        "model_name": settings.model_name,
        "agent": reviewer.readiness(),
    }


@router.get("/amd/status")
def amd_status(request: Request) -> dict:
    settings = request.app.state.settings
    reviewer = request.app.state.review_provider
    readiness = reviewer.readiness()
    recent_cases = service_from(request).list_cases(limit=50)
    latest_case = recent_cases[0] if recent_cases else None
    latest_review_case = next((item for item in recent_cases if item.review is not None), None)
    latest_review = latest_review_case.review if latest_review_case else None
    latest_execution = {
        "case_id": latest_review_case.case_id if latest_review_case else None,
        "execution_mode": (
            "deterministic_fallback" if latest_review and latest_review.fallback_used
            else "fireworks_live" if latest_review and latest_review.model_invoked and latest_review.model_mode == "fireworks"
            else "live_model" if latest_review and latest_review.model_invoked
            else "deterministic_demo" if latest_review
            else "none"
        ),
        "provider": latest_review.provider if latest_review else None,
        "requested_model": latest_review.requested_model_name if latest_review else None,
        "model": latest_review.model_name if latest_review else None,
        "effective_model": latest_review.model_name if latest_review and latest_review.model_invoked else None,
        "model_fallback_used": bool(latest_review and latest_review.model_fallback_used),
        "model_fallback_reason": latest_review.model_fallback_reason if latest_review else None,
        "gemma_execution_demonstrated": bool(latest_review and latest_review.model_invoked and "gemma" in latest_review.model_name.lower()),
        "model_invoked": bool(latest_review and latest_review.model_invoked),
        "live_attempted": bool(latest_review and latest_review.live_attempted),
        "fallback_used": bool(latest_review and latest_review.fallback_used),
        "fallback_reason": latest_review.fallback_reason if latest_review else None,
        "provider_request_id": latest_review.provider_request_id if latest_review else None,
        "latency_ms": latest_review.latency_ms if latest_review else 0,
        "token_usage": latest_review.token_usage if latest_review else {},
        "runtime_platform": latest_review.runtime_platform if latest_review else None,
        "provider_http_status": latest_review.provider_http_status if latest_review else None,
        "provider_error_code": latest_review.provider_error_code if latest_review else None,
        "provider_error_message": latest_review.provider_error_message if latest_review else None,
        "structured_output_valid": bool(latest_review and latest_review.structured_output_valid),
        "review_output_accepted": bool(
            latest_review
            and latest_review.model_invoked
            and latest_review.structured_output_valid
            and not latest_review.fallback_used
        ),
    }
    return {
        "track": "AMD Developer Hackathon Act II — Unicorn Track",
        "builder": "AUREX SICOS Advisory Ltd",
        "product": "GateTrack Sentinel",
        "release": RELEASE_LABEL,
        "version": APP_VERSION,
        "provider_mode": settings.model_mode,
        "model_name": settings.model_name,
        "requested_model": settings.model_name,
        "preferred_serverless_model": settings.fireworks_preferred_serverless_model or None,
        "dynamic_discovery_enabled": settings.fireworks_dynamic_discovery_enabled,
        "serverless_discovery": readiness.get("serverless_discovery", {}),
        "last_successful_model": readiness.get("last_successful_model"),
        "fireworks_allow_model_fallback": settings.fireworks_allow_model_fallback,
        "try_undiscovered_requested_model": settings.fireworks_try_undiscovered_requested_model,
        "fireworks_base_url": settings.fireworks_base_url,
        "fireworks_key_configured": settings.fireworks_key_configured,
        "live_model_available": readiness.get("live_model_available", False),
        "callability_verified": readiness.get("callability_verified", False),
        "last_probe": readiness.get("last_probe", {}),
        "fallback_enabled": settings.model_fallback_enabled,
        "boundary": "AMD/Fireworks/Gemma is used after deterministic controls: the model may draft review narratives, but validation, security, routing, scoring and human authority remain authoritative.",
        "submission_claim": "Containerized Unicorn Track product demo with visible GateTrack workflow, an API-discovered Fireworks serverless lane, a separate Gemma deployment lane, deterministic fallback and audit-ready evidence packs.",
        "agent": readiness,
        "latest_case_id": latest_case.case_id if latest_case else None,
        "latest_review_case_id": latest_review_case.case_id if latest_review_case else None,
        "latest_execution": latest_execution,
        "hardware_attestation_note": "Application metadata proves provider execution only; use AMD Developer Cloud notebook or provider console evidence to corroborate the specific AMD GPU hardware lane.",
    }


@router.post("/amd/probe")
def amd_probe(request: Request) -> dict:
    reviewer = request.app.state.review_provider
    result = reviewer.probe()
    return {
        "release": RELEASE_LABEL,
        "version": APP_VERSION,
        "provider_mode": request.app.state.settings.model_mode,
        "probe": result,
        "agent": reviewer.readiness(),
    }


@router.post("/visitors", response_model=CaseRecord, status_code=201)
def create_visitor_case(payload: VisitorRequest, request: Request) -> CaseRecord:
    return service_from(request).process(payload)


@router.get("/visitors/{case_id}", response_model=CaseRecord)
def get_visitor_case(case_id: str, request: Request) -> CaseRecord:
    record = service_from(request).get_case(case_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Case not found")
    return record


@router.get("/cases", response_model=list[CaseRecord])
def list_cases(
    request: Request,
    query: str = "",
    status: str | None = None,
    route: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
) -> list[CaseRecord]:
    return service_from(request).list_cases(
        query=query,
        status=status,
        route=route,
        limit=limit,
    )


@router.get("/cases/summary")
def case_summary(request: Request) -> dict:
    return service_from(request).case_summary()


@router.get("/exports/cases/{case_id}")
def export_case(case_id: str, request: Request) -> dict:
    try:
        return service_from(request).export_case_evidence(case_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.get("/exports/cases/{case_id}/amd")
def export_amd_case(case_id: str, request: Request) -> dict:
    try:
        return service_from(request).export_amd_evidence_pack(case_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.get("/proof/{case_id}")
def get_proof_packet(case_id: str, request: Request) -> dict:
    try:
        return service_from(request).proof_packet(case_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.get("/proof/{case_id}/verify")
def verify_proof_packet(case_id: str, request: Request) -> dict:
    try:
        return service_from(request).verify_case_proof(case_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.post("/proof/verify-portable")
def verify_portable_proof_packet(payload: dict) -> dict:
    return verify_after_json_round_trip(payload)


@router.get("/proof/{case_id}/tamper-demo")
def proof_tamper_demo(case_id: str, request: Request) -> dict:
    try:
        return service_from(request).proof_tamper_demo(case_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.get("/replay/scenarios")
def replay_scenarios() -> dict:
    return {"scenarios": REPLAY_SCENARIOS}


@router.post("/replay/{case_id}")
def run_replay(case_id: str, payload: ReplayRequest, request: Request) -> dict:
    try:
        return service_from(request).replay(case_id, payload.scenario)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc


@router.get("/loops/contracts")
def loop_contracts(request: Request) -> dict:
    return {"contracts": service_from(request).loop_contracts()}


@router.get("/loops/runs")
def loop_runs(
    request: Request,
    case_id: str | None = None,
    limit: int = Query(default=500, ge=1, le=2000),
) -> dict:
    return {
        "case_id": case_id,
        "runs": service_from(request).loop_runs(case_id=case_id, limit=limit),
        "summary": service_from(request).loop_summary(case_id=case_id),
    }


@router.get("/loops/summary")
def loop_summary(request: Request, case_id: str | None = None) -> dict:
    return service_from(request).loop_summary(case_id=case_id)


@router.post("/loops/simulate")
def simulate_loop(payload: LoopTestRequest, request: Request) -> dict:
    try:
        return service_from(request).simulate_loop(payload.scenario)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/system/check")
def system_check(request: Request) -> dict:
    settings = request.app.state.settings
    return run_system_check(
        evaluation_path=settings.evaluation_path,
        policy_path=settings.policy_path,
        store=request.app.state.workflow_service.store,
        policies=request.app.state.workflow_service.policies,
        reviewer=request.app.state.review_provider,
        app_version=APP_VERSION,
        release_label=RELEASE_LABEL,
        release_name=RELEASE_NAME,
    )


@router.delete("/demo/reset")
def reset_demo(request: Request) -> dict:
    deleted = service_from(request).reset_demo_data()
    return {"status": "reset", **deleted}


@router.get("/reviews", response_model=list[CaseRecord])
def get_review_queue(request: Request) -> list[CaseRecord]:
    return service_from(request).list_review_queue()


def _record_decision(
    case_id: str,
    decision: ReviewDecision,
    payload: ReviewDecisionInput,
    request: Request,
) -> CaseRecord:
    try:
        return service_from(request).record_decision(
            case_id=case_id,
            decision=decision,
            reviewer=payload.reviewer,
            reason=payload.reason,
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Case not found") from exc
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.post("/reviews/{case_id}/approve", response_model=CaseRecord)
def approve_case(case_id: str, payload: ReviewDecisionInput, request: Request) -> CaseRecord:
    return _record_decision(case_id, ReviewDecision.APPROVE, payload, request)


@router.post("/reviews/{case_id}/reject", response_model=CaseRecord)
def reject_case(case_id: str, payload: ReviewDecisionInput, request: Request) -> CaseRecord:
    return _record_decision(case_id, ReviewDecision.REJECT, payload, request)


@router.post("/reviews/{case_id}/request-info", response_model=CaseRecord)
def request_more_information(
    case_id: str, payload: ReviewDecisionInput, request: Request
) -> CaseRecord:
    return _record_decision(case_id, ReviewDecision.REQUEST_INFO, payload, request)


@router.post("/reviews/{case_id}/acknowledge-block", response_model=CaseRecord)
def acknowledge_block(case_id: str, payload: ReviewDecisionInput, request: Request) -> CaseRecord:
    return _record_decision(case_id, ReviewDecision.ACKNOWLEDGE_BLOCK, payload, request)


@router.post("/reviews/{case_id}/escalate-security", response_model=CaseRecord)
def escalate_security(case_id: str, payload: ReviewDecisionInput, request: Request) -> CaseRecord:
    return _record_decision(case_id, ReviewDecision.ESCALATE_SECURITY, payload, request)


@router.get("/audits/{case_id}")
def get_audit(case_id: str, request: Request) -> dict:
    service = service_from(request)
    if service.get_case(case_id) is None:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"case_id": case_id, "events": service.get_audit(case_id)}


@router.post("/evaluation/run")
def evaluate(request: Request) -> dict:
    settings = request.app.state.settings
    return run_evaluation(
        evaluation_path=settings.evaluation_path,
        policy_path=settings.policy_path,
    )


@router.post("/evaluation/agent/run")
def evaluate_live_agent(request: Request) -> dict:
    settings = request.app.state.settings
    return run_agent_evaluation(
        evaluation_path=settings.evaluation_path,
        policy_path=settings.policy_path,
        reviewer=request.app.state.review_provider,
        max_cases=settings.agent_evaluation_cases,
        overall_timeout_seconds=settings.agent_evaluation_timeout_seconds,
    )
