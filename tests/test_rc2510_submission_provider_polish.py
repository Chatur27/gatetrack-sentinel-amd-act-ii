from __future__ import annotations

import httpx

from backend.schemas import PolicyReference, RiskFactor, RiskResult, RiskRoute, VisitorRequest
from backend.services.reviewer import FireworksReviewProvider


def _request() -> VisitorRequest:
    return VisitorRequest(
        visitor_name="Taylor Chen", visitor_type="contractor", host_name="Morgan Patel",
        host_confirmed=True, organisation="DemoTech Services", visit_purpose="Network maintenance",
        visit_date="2026-06-28", arrival_time="18:30:00", expected_duration_minutes=120,
        requested_area="server_room", identity_document_type="passport", visits_last_30_days=1,
        additional_notes="Maintenance under fictional work order GT-204.",
    )


def _risk() -> RiskResult:
    return RiskResult(score=5, route=RiskRoute.ESCALATED_REVIEW, factors=[
        RiskFactor(code="AFTER_HOURS", points=2, description="The visit is outside normal operating hours."),
        RiskFactor(code="RESTRICTED_AREA", points=3, description="The requested area is restricted."),
    ])


def _policies() -> list[PolicyReference]:
    return [
        PolicyReference(id="VP-4.3", title="After-hours contractor access", rule="Supervisor approval required."),
        PolicyReference(id="VP-3.2", title="Restricted-area access", rule="Documented need required."),
    ]


def test_explicit_final_section_is_accepted_without_exposing_reasoning() -> None:
    payload = FireworksReviewProvider._safe_plaintext_payload(
        "Analysis: internal deliberation that must not be shown.\nFinal Answer: Taylor Chen requires supervisor review for restricted after-hours access.",
        request=_request(), selected_policy_ids={"VP-4.3", "VP-3.2"},
    )
    assert payload["summary"].startswith("Taylor Chen requires supervisor review")
    assert "internal deliberation" not in payload["summary"]
    assert payload["grounding_policy_ids"] == ["VP-3.2", "VP-4.3"]


def test_dict_provider_content_is_accepted_as_structured_review(monkeypatch) -> None:
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")

    def fake_post_chat(**_):
        payload = {
            "id": "chatcmpl-rc2510", "created": 123,
            "choices": [{"message": {"content": {
                "public_summary": "Taylor Chen requires supervisor review for restricted after-hours access.",
                "confidence": 0.84,
                "limitations": "Final authority remains with the authorised human reviewer.",
                "policy_ids": ["VP-4.3", "VP-3.2"],
            }}}],
            "usage": {"prompt_tokens": 10, "completion_tokens": 15, "total_tokens": 25},
        }
        return payload, httpx.Response(200), 250

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    review = provider._execute_once(
        _request(), _risk(), _policies(),
        model_name="accounts/fireworks/models/qwen3p7-plus",
        requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
        model_fallback_used=True, model_fallback_reason="dynamic_serverless_discovery",
    )
    assert review.fallback_used is False
    assert review.structured_output_valid is True
    assert review.provider_request_id == "chatcmpl-rc2510"
    assert review.grounding_policy_ids == ["VP-4.3", "VP-3.2"]
