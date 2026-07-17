"""Run a minimal SiliconFlow LLM smoke call without printing secrets.

The script reads the API key from key.txt first, then falls back to .env.
It writes a redacted evidence JSON file for course submission.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib import error, request


ROOT = Path(__file__).resolve().parents[1]
EVIDENCE_PATH = ROOT / "docs" / "siliconflow_llm_call_evidence.json"
BASE_URL = "https://api.siliconflow.cn/v1"
DEFAULT_MODEL = "deepseek-ai/DeepSeek-V3.2"


def load_env_file() -> dict[str, str]:
    env_path = ROOT / ".env"
    values: dict[str, str] = {}
    if not env_path.exists():
        return values
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def load_api_key(env_values: dict[str, str]) -> str:
    key_path = ROOT / "key.txt"
    if key_path.exists():
        key = key_path.read_text(encoding="utf-8").strip()
        if key:
            return key
    return env_values.get("LLM_SILICONFLOW_API_KEY", "").strip()


def api_json(method: str, url: str, api_key: str, payload: dict | None = None) -> dict:
    try:
        import requests
    except Exception:
        requests = None

    if requests is not None:
        response = requests.request(
            method,
            url,
            json=payload,
            headers={"Authorization": f"Bearer {api_key}"},
            timeout=60,
        )
        response.raise_for_status()
        return response.json()

    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = request.Request(
        url,
        data=body,
        method=method,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    with request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def choose_model(api_key: str, configured_model: str) -> str:
    candidate_order = [
        configured_model,
        DEFAULT_MODEL,
        "deepseek-ai/DeepSeek-V3",
        "Qwen/Qwen3-8B",
        "Qwen/Qwen2.5-7B-Instruct",
        "THUDM/glm-4-9b-chat",
    ]
    try:
        models_payload = api_json("GET", f"{BASE_URL}/models", api_key)
    except Exception:
        return configured_model or DEFAULT_MODEL

    ids = []
    for item in models_payload.get("data", []):
        if isinstance(item, dict) and isinstance(item.get("id"), str):
            ids.append(item["id"])

    available = set(ids)
    for candidate in candidate_order:
        if candidate and candidate in available:
            return candidate

    for model_id in ids:
        lower = model_id.lower()
        if any(token in lower for token in ("embedding", "rerank", "whisper", "stable-diffusion", "flux")):
            continue
        return model_id

    return configured_model or DEFAULT_MODEL


def main() -> int:
    env_values = load_env_file()
    api_key = load_api_key(env_values)
    if not api_key:
        raise SystemExit("Missing SiliconFlow API key. Put it in key.txt or .env.")

    configured_model = env_values.get("LITELLM_MODEL", "").removeprefix("openai/") or DEFAULT_MODEL
    model = choose_model(api_key, configured_model)
    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": "用一句中文说明大模型在股票量化分析项目中的作用。",
            }
        ],
        "temperature": 0.2,
        "max_tokens": 120,
    }

    started_at = datetime.now(timezone.utc).isoformat()
    try:
        response = api_json("POST", f"{BASE_URL}/chat/completions", api_key, payload)
        content = response.get("choices", [{}])[0].get("message", {}).get("content", "")
        evidence = {
            "status": "success",
            "provider": "siliconflow",
            "base_url": BASE_URL,
            "model": model,
            "started_at_utc": started_at,
            "completed_at_utc": datetime.now(timezone.utc).isoformat(),
            "api_key": "REDACTED",
            "response_preview": content[:180],
            "usage": response.get("usage", {}),
        }
        EVIDENCE_PATH.write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"SUCCESS provider=siliconflow model={model} evidence={EVIDENCE_PATH}")
        return 0
    except error.HTTPError as exc:
        error_body = exc.read().decode("utf-8", errors="replace")[:400]
        evidence = {
            "status": "failed",
            "provider": "siliconflow",
            "base_url": BASE_URL,
            "model": model,
            "started_at_utc": started_at,
            "completed_at_utc": datetime.now(timezone.utc).isoformat(),
            "api_key": "REDACTED",
            "http_status": exc.code,
            "error_preview": error_body,
        }
        EVIDENCE_PATH.write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"FAILED provider=siliconflow model={model} http_status={exc.code} evidence={EVIDENCE_PATH}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
