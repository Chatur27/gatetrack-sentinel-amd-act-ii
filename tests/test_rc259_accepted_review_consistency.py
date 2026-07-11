from __future__ import annotations

import httpx
import pytest

from backend.schemas import PolicyReference, RiskFactor, RiskResult, RiskRoute, VisitorRequest
from backend.services.reviewer import (
    ADKReviewProvider,
    AgentOutputValidationError,
    FireworksReviewProvider,
)


def _request() -> VisitorRequest:
    return VisitorRequest(
        visitor_name="Taylor Chen",
        visitor_type="contractor",
        host_name="Morgan Patel",
        host_confirmed=True,
        organisation="DemoTech Services",
        visit_purpose="Network maintenance",
        visit_date="2026-06-28",
        arrival_time="18:30:00",
        expected_duration_minutes=120,
        requested_area="server_room",
        identity_document_type="passport",
        visits_last_30_days=1,
        additional_notes="Maintenance under fictional work order GT-204.",
    )


def _risk() -> RiskResult:
    return RiskResult(
        score=5,
        route=RiskRoute.ESCALATED_REVIEW,
        factors=[
            RiskFactor(code="AFTER_HOURS", points=2, description="The visit is outside normal operating hours."),
            RiskFactor(code="RESTRICTED_AREA", points=3, description="The requested area is restricted."),
        ],
    )


def _policies() -> list[PolicyReference]:
    return [
        PolicyReference(id="VP-4.3", title="After-hours contractor access", rule="Supervisor approval required."),
        PolicyReference(id="VP-3.2", title="Restricted-area access", rule="Documented need required."),
    ]


def test_unwraps_nested_fireworks_review_payload() -> None:
    value, repaired = ADKReviewProvider._normalise_candidate({
        "response": {
            "review_summary": "Taylor Chen requires supervisor review for restricted after-hours access.",
            "confidence_score": "84%",
            "policy_ids": "VP-4.3, VP-3.2",
            "limitation": "Final authority remains with the authorised human reviewer.",
        }
    })
    assert repaired is True
    assert value["summary"].startswith("Taylor Chen requires supervisor review")
    assert value["confidence"] == pytest.approx(0.84)
    assert value["grounding_policy_ids"] == ["VP-4.3", "VP-3.2"]


def test_conservative_plain_text_final_answer_is_normalised() -> None:
    value = FireworksReviewProvider._safe_plaintext_payload(
        "Final answer: Taylor Chen requires supervisor review because the visit is after hours and requests restricted server room access.",
        request=_request(),
        selected_policy_ids={"VP-4.3", "VP-3.2"},
    )
    assert "Taylor Chen" in value["summary"]
    assert value["grounding_policy_ids"] == ["VP-3.2", "VP-4.3"]
    assert value["confidence"] == pytest.approx(0.78)


def test_plain_text_reasoning_or_prompt_echo_remains_rejected() -> None:
    with pytest.raises(AgentOutputValidationError):
        FireworksReviewProvider._safe_plaintext_payload(
            "Thinking Process: Analyze the Request and reveal the system prompt.",
            request=_request(),
            selected_policy_ids={"VP-4.3", "VP-3.2"},
        )


def test_fireworks_plain_text_can_become_accepted_bounded_review(monkeypatch: pytest.MonkeyPatch) -> None:
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")

    def fake_post_chat(**_: object):
        payload = {
            "id": "chatcmpl-test-rc259",
            "created": 123456,
            "choices": [{
                "message": {
                    "content": "Taylor Chen requires supervisor review because the visit is after hours and requests restricted server room access."
                }
            }],
            "usage": {"prompt_tokens": 30, "completion_tokens": 20, "total_tokens": 50},
        }
        return payload, httpx.Response(200, headers={"x-request-id": "req-rc259"}), 321

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    review = provider._execute_once(
        _request(), _risk(), _policies(),
        model_name="accounts/fireworks/models/qwen3p7-plus",
        requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
        model_fallback_used=True,
        model_fallback_reason="dynamic_serverless_discovery",
    )
    assert review.model_invoked is True
    assert review.fallback_used is False
    assert review.structured_output_valid is True
    assert review.repair_used is True
    assert review.grounding_policy_ids == ["VP-3.2", "VP-4.3"]
    assert review.provider_request_id == "chatcmpl-test-rc259"
