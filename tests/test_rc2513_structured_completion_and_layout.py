from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_fireworks_completion_budget_and_bounded_retry_are_present():
    source = (ROOT / "backend/services/reviewer.py").read_text(encoding="utf-8")
    assert "request_completion(1024)" in source
    assert "request_completion(2048)" in source
    assert 'reasoning_effort="none"' in source
    assert "finish_reason_length_after_2048_retry" in source


def test_evidence_list_uses_stable_intrinsic_cards():
    source = (ROOT / "frontend/src/pages/EvidencePack.jsx").read_text(encoding="utf-8")
    css = (ROOT / "frontend/src/styles.css").read_text(encoding="utf-8")
    assert "evidence-case-item--stable" in source
    assert "scrollIntoView" not in source
    assert "grid-auto-rows: max-content" in css
    assert "min-height: 82px" in css


def test_testlab_has_contained_responsive_grid():
    source = (ROOT / "frontend/src/pages/TestLab.jsx").read_text(encoding="utf-8")
    css = (ROOT / "frontend/src/styles.css").read_text(encoding="utf-8")
    assert "testlab-layout--rc2513" in source
    assert ".testlab-layout--rc2513 > *" in css
    assert "overflow-x: hidden" in css


def test_length_finish_reason_retries_once_with_larger_budget(monkeypatch):
    import httpx

    from backend.schemas import (
        PolicyReference,
        RiskFactor,
        RiskResult,
        RiskRoute,
        VisitorRequest,
    )
    from backend.services.reviewer import FireworksReviewProvider

    request = VisitorRequest.model_validate({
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
    risk = RiskResult(
        score=5,
        route=RiskRoute.ESCALATED_REVIEW,
        factors=[
            RiskFactor(code="AFTER_HOURS", points=2, description="After-hours visit."),
            RiskFactor(code="RESTRICTED_AREA", points=3, description="Restricted area."),
        ],
    )
    policies = [
        PolicyReference(id="VP-4.3", title="After-hours contractor access", rule="Supervisor approval required."),
        PolicyReference(id="VP-3.2", title="Restricted-area access", rule="Explicit approval required."),
    ]
    provider = FireworksReviewProvider(model_name="accounts/fireworks/models/qwen3p7-plus")
    budgets = []

    def fake_post_chat(**kwargs):
        budgets.append(kwargs["max_tokens"])
        if len(budgets) == 1:
            return ({
                "id": "chatcmpl-short",
                "choices": [{"finish_reason": "length", "message": {"content": '{"summary":"truncated'}}],
                "usage": {"prompt_tokens": 10, "completion_tokens": 1024, "total_tokens": 1034},
            }, httpx.Response(200), 100)
        return ({
            "id": "chatcmpl-complete",
            "choices": [{"finish_reason": "stop", "message": {"content": (
                '{"summary":"Taylor Chen requires supervisor review for after-hours restricted access.",'
                '"confidence":0.91,"limitations":"Final authority remains with an authorised human reviewer.",'
                '"grounding_policy_ids":["VP-4.3","VP-3.2"],'
                '"recommended_route":"escalated_review"}'
            )}}],
            "usage": {"prompt_tokens": 10, "completion_tokens": 80, "total_tokens": 90},
        }, httpx.Response(200), 120)

    monkeypatch.setattr(provider, "_post_chat", fake_post_chat)
    review = provider._execute_once(
        request, risk, policies,
        model_name="accounts/fireworks/models/qwen3p7-plus",
        requested_model_name="accounts/fireworks/models/gemma-3-27b-it",
        model_fallback_used=True,
        model_fallback_reason="dynamic_serverless_discovery",
    )
    assert budgets == [1024, 2048]
    assert review.fallback_used is False
    assert review.retry_count == 1
    assert review.latency_ms == 220
    assert review.token_usage["total_tokens"] == 1124
