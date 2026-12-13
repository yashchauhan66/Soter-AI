import json
from unittest.mock import MagicMock
from soter import Soter, GuardResult
from soter.utils import DEFAULT_TIMEOUT, DEFAULT_BLOCKED_RESPONSE, DEFAULT_OUTPUT_BLOCKED_RESPONSE


def test_python_sdk_parity_defaults_and_env(monkeypatch):
    monkeypatch.delenv("SOTER_API_KEY", raising=False)
    monkeypatch.setenv("SOTERAI_API_KEY", "sk_test_1234567890")
    monkeypatch.setenv("SOTERAI_ALLOWED_PII_ENTITIES", "phone, email")
    monkeypatch.setenv("SOTERAI_BLOCKED_MESSAGE", "Custom brand refusal.")
    guard = Soter()
    assert guard.api_key == "sk_test_1234567890"
    assert guard.timeout == DEFAULT_TIMEOUT == 15.0
    assert guard.allowed_pii_entities == ["PHONE", "EMAIL"]
    assert guard.blocked_message == "Custom brand refusal."


def test_python_sdk_forwards_allowed_pii_and_formats_user_message():
    session = MagicMock()
    resp = MagicMock()
    resp.status_code = 200
    resp.headers = {}
    resp.text = json.dumps({
        "allowed": True,
        "action": "ALLOW",
        "riskScore": 0,
        "riskTypes": [],
        "reason": "ok",
        "safeText": "Call 9876543210",
    })
    session.post.return_value = resp

    guard = Soter(api_key="sk_test_key", allowed_pii_entities=["PHONE", "EMAIL"], session=session)
    guard.input("Call 9876543210")
    sent_in = session.post.call_args.kwargs["json"]
    assert sent_in["allowedPiiEntities"] == ["PHONE", "EMAIL"]

    # Output stays protected by default (does not inherit input allowlist)
    guard.output("Customer phone 9876543210")
    sent_out = session.post.call_args.kwargs["json"]
    assert "allowedPiiEntities" not in sent_out

    blocked = GuardResult(allowed=False, action="BLOCK", risk_score=95, risk_types=["PROMPT_INJECTION"], reason="raw")
    assert guard.get_user_message(blocked, "INPUT") == DEFAULT_BLOCKED_RESPONSE
    assert guard.get_user_message(blocked, "OUTPUT") == DEFAULT_OUTPUT_BLOCKED_RESPONSE
