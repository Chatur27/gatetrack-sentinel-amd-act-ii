from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

REPO_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(REPO_ROOT / ".env")


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True, slots=True)
class Settings:
    environment: str = "development"
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    db_path: str = str(REPO_ROOT / "runtime" / "gatetrack_sentinel.db")
    policy_path: str = str(REPO_ROOT / "data" / "visitor_policy.json")
    evaluation_path: str = str(REPO_ROOT / "data" / "evaluation_cases.json")
    model_mode: str = "mock"
    model_name: str = "accounts/fireworks/models/gemma-3-27b-it"
    fireworks_preferred_serverless_model: str = ""
    fireworks_models_api_url: str = "https://api.fireworks.ai/v1/accounts/fireworks/models"
    fireworks_dynamic_discovery_enabled: bool = True
    fireworks_discovery_max_candidates: int = 5
    fireworks_discovery_cache_seconds: float = 300.0
    fireworks_allow_model_fallback: bool = True
    fireworks_try_undiscovered_requested_model: bool = False
    fireworks_probe_timeout_seconds: float = 12.0
    fireworks_model_quarantine_seconds: float = 120.0
    fireworks_review_candidate_limit: int = 2
    model_timeout_seconds: float = 18.0
    model_max_attempts: int = 2
    mcp_connect_timeout_seconds: float = 12.0
    mcp_reuse_enabled: bool = True
    mcp_prewarm_enabled: bool = True
    model_thinking_budget: int = 0
    circuit_breaker_seconds: float = 90.0
    model_fallback_enabled: bool = True
    agent_evaluation_cases: int = 5
    agent_evaluation_timeout_seconds: float = 60.0
    adk_app_name: str = "gatetrack_sentinel_api"
    adk_user_id: str = "gatetrack_demo_user"
    fireworks_base_url: str = "https://api.fireworks.ai/inference/v1"
    log_level: str = "INFO"

    @property
    def gemini_key_configured(self) -> bool:
        return bool(os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY"))

    @property
    def fireworks_key_configured(self) -> bool:
        return bool(os.getenv("FIREWORKS_API_KEY"))

    @classmethod
    def from_env(cls, *, db_path: str | None = None) -> Settings:
        resolved_db = db_path or os.getenv(
            "GTS_DB_PATH", str(REPO_ROOT / "runtime" / "gatetrack_sentinel.db")
        )
        if resolved_db != ":memory:":
            db_file = Path(resolved_db)
            if not db_file.is_absolute():
                db_file = REPO_ROOT / db_file
            db_file.parent.mkdir(parents=True, exist_ok=True)
            resolved_db = str(db_file)

        return cls(
            environment=os.getenv("GTS_ENV", "development"),
            api_host=os.getenv("GTS_API_HOST", "127.0.0.1"),
            api_port=int(os.getenv("GTS_API_PORT", "8000")),
            db_path=resolved_db,
            policy_path=os.getenv("GTS_POLICY_PATH", str(REPO_ROOT / "data" / "visitor_policy.json")),
            evaluation_path=os.getenv(
                "GTS_EVALUATION_PATH", str(REPO_ROOT / "data" / "evaluation_cases.json")
            ),
            model_mode=os.getenv("GTS_MODEL_MODE", "mock").lower(),
            model_name=os.getenv("GTS_MODEL", "accounts/fireworks/models/gemma-3-27b-it"),
            fireworks_preferred_serverless_model=os.getenv(
                "FIREWORKS_PREFERRED_SERVERLESS_MODEL", ""
            ).strip(),
            fireworks_models_api_url=os.getenv(
                "FIREWORKS_MODELS_API_URL",
                "https://api.fireworks.ai/v1/accounts/fireworks/models",
            ).strip(),
            fireworks_dynamic_discovery_enabled=_env_bool(
                "FIREWORKS_DYNAMIC_DISCOVERY_ENABLED", True
            ),
            fireworks_discovery_max_candidates=max(1, int(os.getenv(
                "FIREWORKS_DISCOVERY_MAX_CANDIDATES", "5"
            ))),
            fireworks_discovery_cache_seconds=max(0.0, float(os.getenv(
                "FIREWORKS_DISCOVERY_CACHE_SECONDS", "300"
            ))),
            fireworks_allow_model_fallback=_env_bool("FIREWORKS_ALLOW_MODEL_FALLBACK", True),
            fireworks_try_undiscovered_requested_model=_env_bool(
                "FIREWORKS_TRY_UNDISCOVERED_REQUESTED_MODEL", False
            ),
            fireworks_probe_timeout_seconds=float(os.getenv("FIREWORKS_PROBE_TIMEOUT_SECONDS", "12")),
            fireworks_model_quarantine_seconds=float(os.getenv("FIREWORKS_MODEL_QUARANTINE_SECONDS", "120")),
            fireworks_review_candidate_limit=max(1, int(os.getenv("FIREWORKS_REVIEW_CANDIDATE_LIMIT", "2"))),
            model_timeout_seconds=float(os.getenv("GTS_MODEL_TIMEOUT_SECONDS", "18")),
            model_max_attempts=max(1, int(os.getenv("GTS_MODEL_MAX_ATTEMPTS", "2"))),
            mcp_connect_timeout_seconds=float(
                os.getenv("GTS_MCP_CONNECT_TIMEOUT_SECONDS", "12")
            ),
            mcp_reuse_enabled=_env_bool("GTS_MCP_REUSE_ENABLED", True),
            mcp_prewarm_enabled=_env_bool("GTS_MCP_PREWARM_ENABLED", True),
            model_thinking_budget=int(os.getenv("GTS_MODEL_THINKING_BUDGET", "0")),
            circuit_breaker_seconds=float(
                os.getenv("GTS_AGENT_CIRCUIT_BREAKER_SECONDS", "90")
            ),
            model_fallback_enabled=_env_bool("GTS_MODEL_FALLBACK_ENABLED", True),
            agent_evaluation_cases=max(1, int(os.getenv("GTS_AGENT_EVALUATION_CASES", "5"))),
            agent_evaluation_timeout_seconds=max(10.0, float(os.getenv("GTS_AGENT_EVALUATION_TIMEOUT_SECONDS", "60"))),
            adk_app_name=os.getenv("GTS_ADK_APP_NAME", "gatetrack_sentinel_api"),
            adk_user_id=os.getenv("GTS_ADK_USER_ID", "gatetrack_demo_user"),
            fireworks_base_url=os.getenv("FIREWORKS_BASE_URL", "https://api.fireworks.ai/inference/v1"),
            log_level=os.getenv("GTS_LOG_LEVEL", "INFO").upper(),
        )
