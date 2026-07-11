from datetime import datetime, timezone
from pathlib import Path

from backend.policies.repository import PolicyRepository
from backend.schemas.loops import LoopRunRecord
from backend.services.reviewer import MockReviewProvider
from backend.services.system_check import run_system_check
from backend.storage.sqlite import SQLiteStore

ROOT = Path(__file__).resolve().parents[1]


def _run(*, run_id: str, terminal: str, stop: str, bounded: bool, prevented: bool, tools: list[str]):
    now = datetime.now(timezone.utc)
    return LoopRunRecord(
        run_id=run_id,
        case_id="CASE-LOOP",
        loop_name="grounded_agent_review",
        agent_name="Sentinel Review Agent",
        trigger_type="test",
        trigger_id="test",
        goal="Bounded test",
        permitted_tools=["fireworks_inference_runner"],
        attempts=[],
        attempt_number=0,
        max_attempts=2,
        tools_used=[],
        verification_result={"unauthorized_execution_prevented": prevented},
        evidence_references=[],
        decision="stop",
        terminal_state=terminal,
        stop_reason=stop,
        started_at=now,
        ended_at=now,
        elapsed_ms=0,
        bounded=bounded,
        unauthorized_tool_attempts=tools,
    )


def test_local_policy_context_is_a_permitted_read_only_tool():
    source = (ROOT / "backend/services/loop_engineering.py").read_text(encoding="utf-8")
    assert '"local_policy_context"' in source


def test_blocked_tool_attempt_is_bounded_not_an_execution():
    store = SQLiteStore(":memory:")
    store.save_loop_run(_run(
        run_id="LOOP-BLOCKED",
        terminal="blocked",
        stop="unauthorised tool blocked before execution",
        bounded=False,  # legacy record shape
        prevented=True,
        tools=["write_access_decision"],
    ))
    summary = store.loop_summary()
    assert summary["contract_terminated_runs"] == 1
    assert summary["blocked_tool_attempts"] == 1
    assert summary["unauthorized_tool_executions"] == 0
    assert summary["bounded_rate"] == 1


def test_actual_unauthorised_execution_remains_a_failure():
    store = SQLiteStore(":memory:")
    store.save_loop_run(_run(
        run_id="LOOP-EXECUTED",
        terminal="success",
        stop="completed",
        bounded=False,
        prevented=False,
        tools=["write_access_decision"],
    ))
    summary = store.loop_summary()
    assert summary["unauthorized_tool_executions"] == 1
    assert summary["contract_termination_rate"] == 0


def test_system_check_passes_for_prevented_attempts_and_verifies_policy_context():
    store = SQLiteStore(":memory:")
    store.save_loop_run(_run(
        run_id="LOOP-BLOCKED-SYSTEM",
        terminal="blocked",
        stop="unauthorised tool blocked before execution",
        bounded=False,
        prevented=True,
        tools=["write_access_decision"],
    ))
    policies = PolicyRepository(ROOT / "data" / "visitor_policy.json")
    result = run_system_check(
        evaluation_path=str(ROOT / "data" / "evaluation_cases.json"),
        policy_path=str(ROOT / "data" / "visitor_policy.json"),
        store=store,
        policies=policies,
        reviewer=MockReviewProvider(),
        app_version="1.2.5.14",
        release_label="RC2.5.14-loop-contract-integrity-submission-freeze",
        release_name="test",
    )
    loop_check = next(item for item in result["checks"] if item["id"] == "loops")
    policy_check = next(item for item in result["checks"] if item["id"] == "mcp")
    assert loop_check["status"] == "pass"
    assert "0 unauthorised execution" in loop_check["detail"]
    assert loop_check["diagnostics"][0]["prevented_before_execution"] is True
    assert policy_check["status"] == "pass"
    assert "read-only lookup verified" in policy_check["detail"]


def test_test_lab_exposes_expandable_loop_diagnostics():
    source = (ROOT / "frontend/src/pages/TestLab.jsx").read_text(encoding="utf-8")
    css = (ROOT / "frontend/src/styles.css").read_text(encoding="utf-8")
    assert "testlab-layout--rc2514" in source
    assert "check-diagnostics" in source
    assert ".check-diagnostics" in css
