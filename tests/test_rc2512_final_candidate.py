from __future__ import annotations

import httpx
import pytest

from backend.schemas import PolicyReference, RiskFactor, RiskResult, RiskRoute, VisitorRequest
from backend.services.reviewer import FireworksRequestError, FireworksReviewProvider


def _request() -> VisitorRequest:
    return VisitorRequest.model_validate({
        "visitor_name": "Taylor Chen",
        "visitor_type": "contractor",
        "host_name": "Morgan Patel",
        "host_confirmed": True,
        "organisation": "DemoTech Services",
        "visit_purpose": "Network maintenance",
        "visit_date": "2026-06-28",
        "arrival_time": "18:30",
        "expected_duration_minutes": 120,
        "requested_area": "server_room",
        "identity_document_type": "passport",
        "visits_last_30_days": 1,
        "additional_notes": "Maintenance under fictional work order GT-204.",
    })


def _risk() -> RiskResult:
    return RiskResult(
        score=5,
        route=RiskRoute.ESCALATED_REVIEW,
        factors=[
            RiskFactor(code="AFTER_HOURS", points=2, description="After-hours visit."),
            RiskFactor(code="RESTRICTED_AREA", points=3, description="Restricted area."),
        ],
    )


def _policies() -> list[PolicyReference]:
    return [
        PolicyReference(id="VP-4.3", title="After-hours contractor access", rule="Supervisor approval required."),
        PolicyReference(id="VP-3.2", title="Restricted-area access", rule="Explicit approval required."),
    ]


def test_fireworks_uses_native_json_schema(monkeypatch: pytest.MonkeyPatch) -> None:
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")
    captured: dict = {}

    def fake_post_chat(**kwargs):
        captured.update(kwargs)
        return ({
            "id": "chatcmpl-rc2512",
            "created": 123,
            "choices": [{"finish_reason": "stop", "message": {"content": (
                '{"summary":"Taylor Chen requires supervisor review for after-hours restricted access.",'
                '"confidence":0.91,"limitations":"Final authority remains with an authorised human reviewer.",'
                '"grounding_policy_ids":["VP-4.3","VP-3.2"],'
                '"recommended_route":"escalated_review"}'
            )}}],
            "usage": {"prompt_tokens": 10, "completion_tokens": 20, "total_tokens": 30},
        }, httpx.Response(200), 200)

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    review = provider._execute_once(
        _request(), _risk(), _policies(),
        model_name="accounts/fireworks/models/qwen3p7-plus",
        requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
        model_fallback_used=True,
        model_fallback_reason="dynamic_serverless_discovery",
    )
    assert captured["response_format"]["type"] == "json_schema"
    schema = captured["response_format"]["json_schema"]["schema"]
    assert schema["additionalProperties"] is False
    assert "recommended_route" in schema["required"]
    assert review.fallback_used is False
    assert review.grounding_policy_ids == ["VP-4.3", "VP-3.2"]


def test_fireworks_reports_exact_route_mismatch(monkeypatch: pytest.MonkeyPatch) -> None:
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")

    def fake_post_chat(**kwargs):
        return ({
            "id": "chatcmpl-route-mismatch",
            "choices": [{"finish_reason": "stop", "message": {"content": (
                '{"summary":"Taylor Chen requires a controlled review.",'
                '"confidence":0.8,"limitations":"Final authority remains with an authorised human reviewer.",'
                '"grounding_policy_ids":["VP-4.3","VP-3.2"],'
                '"recommended_route":"low_risk"}'
            )}}],
        }, httpx.Response(200), 150)

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    with pytest.raises(FireworksRequestError) as raised:
        provider._execute_once(
            _request(), _risk(), _policies(),
            model_name="accounts/fireworks/models/qwen3p7-plus",
            requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
            model_fallback_used=True,
            model_fallback_reason="dynamic_serverless_discovery",
        )
    assert raised.value.error_code == "validator_route_guardrail"
    assert "route mismatch" in (raised.value.response_message or "")


def test_fireworks_reports_truncated_schema_output(monkeypatch: pytest.MonkeyPatch) -> None:
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")

    def fake_post_chat(**kwargs):
        return ({
            "id": "chatcmpl-truncated",
            "choices": [{"finish_reason": "length", "message": {"content": '{"summary":"truncated'}}],
        }, httpx.Response(200), 100)

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    with pytest.raises(FireworksRequestError) as raised:
        provider._execute_once(
            _request(), _risk(), _policies(),
            model_name="accounts/fireworks/models/qwen3p7-plus",
            requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
            model_fallback_used=True,
            model_fallback_reason="dynamic_serverless_discovery",
        )
    assert raised.value.category == "output_validation"
    assert "finish_reason=length" in (raised.value.response_message or "")
