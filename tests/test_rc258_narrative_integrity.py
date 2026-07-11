from __future__ import annotations

import json

import pytest

from backend.schemas import PolicyReference, RiskFactor, RiskResult, RiskRoute, VisitorRequest
from backend.services.reviewer import ADKReviewProvider, MockReviewProvider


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


def test_extracts_final_public_json_after_reasoning_echo() -> None:
    text = """
Thinking Process: analyse the request and repeat the role.
**Role:** internal bounded review agent
{"debug": "not the answer"}
Final Answer:
```json
{"summary":"Taylor Chen requires supervisor review for after-hours server room access.","confidence":0.86,"limitations":"Final authority remains with the authorised reviewer.","grounding_policy_ids":["VP-4.3","VP-3.2"]}
```
"""
    value, repaired = ADKReviewProvider._normalise_candidate(text)
    assert repaired is True
    assert value["summary"].startswith("Taylor Chen requires supervisor review")
    assert "Thinking Process" not in value["summary"]
    assert value["grounding_policy_ids"] == ["VP-4.3", "VP-3.2"]


def test_rejects_prompt_echo_without_public_json() -> None:
    text = "Thinking Process: Analyze the Request. **Role:** system reviewer. Return only JSON."
    with pytest.raises((ValueError, json.JSONDecodeError)):
        ADKReviewProvider._normalise_candidate(text)


def test_mock_fallback_humanises_route_and_area() -> None:
    policies = [
        PolicyReference(id="VP-4.3", title="After-hours contractor access", rule="Supervisor approval required."),
        PolicyReference(id="VP-3.2", title="Restricted-area access", rule="Documented need required."),
    ]
    review = MockReviewProvider(fallback_used=True, fallback_reason="output_validation").review(
        _request(), _risk(), policies
    )
    assert "server room" in review.summary
    assert "escalated review" in review.summary
    assert "server_room" not in review.summary
    assert "escalated_review" not in review.summary
