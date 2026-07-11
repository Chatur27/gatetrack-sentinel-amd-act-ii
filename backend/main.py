from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.api.router import router
from backend.config import Settings
from backend.policies.repository import PolicyRepository
from backend.services.reviewer import build_review_provider
from backend.services.workflow import WorkflowService
from backend.storage.sqlite import SQLiteStore
from backend.version import APP_VERSION, RELEASE_LABEL, RELEASE_NAME


def create_app(*, db_path: str | None = None) -> FastAPI:
    settings = Settings.from_env(db_path=db_path)
    logging.basicConfig(level=getattr(logging, settings.log_level, logging.INFO))

    store = SQLiteStore(settings.db_path)
    policies = PolicyRepository(settings.policy_path)
    reviewer = build_review_provider(
        model_mode=settings.model_mode,
        model_name=settings.model_name,
        timeout_seconds=settings.model_timeout_seconds,
        max_attempts=settings.model_max_attempts,
        fallback_enabled=settings.model_fallback_enabled,
        app_name=settings.adk_app_name,
        user_id=settings.adk_user_id,
        mcp_connect_timeout_seconds=settings.mcp_connect_timeout_seconds,
        mcp_reuse_enabled=settings.mcp_reuse_enabled,
        mcp_prewarm_enabled=settings.mcp_prewarm_enabled,
        thinking_budget=settings.model_thinking_budget,
        circuit_breaker_seconds=settings.circuit_breaker_seconds,
        fireworks_base_url=settings.fireworks_base_url,
        fireworks_preferred_serverless_model=settings.fireworks_preferred_serverless_model,
        fireworks_models_api_url=settings.fireworks_models_api_url,
        fireworks_dynamic_discovery_enabled=settings.fireworks_dynamic_discovery_enabled,
        fireworks_discovery_max_candidates=settings.fireworks_discovery_max_candidates,
        fireworks_discovery_cache_seconds=settings.fireworks_discovery_cache_seconds,
        fireworks_allow_model_fallback=settings.fireworks_allow_model_fallback,
        try_undiscovered_requested_model=settings.fireworks_try_undiscovered_requested_model,
        fireworks_probe_timeout_seconds=settings.fireworks_probe_timeout_seconds,
        fireworks_model_quarantine_seconds=settings.fireworks_model_quarantine_seconds,
        fireworks_review_candidate_limit=settings.fireworks_review_candidate_limit,
    )
    service = WorkflowService(store=store, policies=policies, reviewer=reviewer)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        prewarm = reviewer.prewarm()
        logging.getLogger(__name__).info("Agent prewarm status: %s", prewarm)
        try:
            yield
        finally:
            reviewer.close()
            store.close()

    application = FastAPI(
        title="GateTrack Sentinel AMD API",
        version=APP_VERSION,
        lifespan=lifespan,
        description=(
            "Synthetic, human-governed GateTrack product demonstration for AMD Act II with deterministic "
            "controls, Fireworks live inference with API-driven serverless model discovery, explicit model-callability diagnostics, a Gemma deployment lane, a read-only policy context service, safe fallback, tamper-evident proof packets, source-confidence mapping, deterministic replay, and bounded loop contracts with explicit stop states. "
            "Not a production legal, security, or compliance decision system."
        ),
    )
    configured_origins = [
        origin.strip()
        for origin in os.getenv("GTS_CORS_ORIGINS", "").split(",")
        if origin.strip()
    ]
    allowed_origins = list(
        dict.fromkeys(
            [
                "http://127.0.0.1:5173",
                "http://localhost:5173",
                *configured_origins,
            ]
        )
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.state.settings = settings
    application.state.workflow_service = service
    application.state.review_provider = reviewer
    @application.exception_handler(RequestValidationError)
    async def request_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        rendered: list[dict[str, str]] = []
        for item in exc.errors():
            raw_message = str(item.get("msg") or "Invalid request value.")
            if raw_message.lower().startswith("value error, "):
                raw_message = raw_message[len("Value error, "):].strip()
            location = [str(part) for part in item.get("loc", ()) if str(part) not in {"body", "query", "path"}]
            rendered.append({
                "field": ".".join(location) or "request",
                "message": raw_message,
            })
        detail = " ".join(dict.fromkeys(entry["message"] for entry in rendered)) or "Request validation failed."
        return JSONResponse(status_code=422, content={"detail": detail, "errors": rendered})

    application.include_router(router)

    @application.get("/")
    def root() -> dict:
        return {
            "name": "GateTrack Sentinel",
            "version": APP_VERSION,
            "release": RELEASE_LABEL,
            "release_name": RELEASE_NAME,
            "status": "AMD Act II product merge build running",
            "docs": "/docs",
            "agent": reviewer.readiness(),
            "disclaimer": "Synthetic educational demonstration only.",
        }

    return application


app = create_app()


if __name__ == "__main__":
    settings = app.state.settings
    uvicorn.run("backend.main:app", host=settings.api_host, port=settings.api_port, reload=False)
