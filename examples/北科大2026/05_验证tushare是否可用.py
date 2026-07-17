from __future__ import annotations

import json
import re
from pathlib import Path

import requests


PROJECT_ROOT = Path(__file__).resolve().parents[2]
KEY_FILE = PROJECT_ROOT / "key.txt"
API_URL = "http://api.tushare.pro"


def load_tushare_token() -> str:
    """从项目根目录 key.txt 读取 Tushare Token，不打印、不保存。"""
    if not KEY_FILE.is_file():
        raise FileNotFoundError(f"未找到密钥文件：{KEY_FILE}")
    token = KEY_FILE.read_text(encoding="utf-8").strip()
    if not token:
        raise ValueError("key.txt 为空，请先写入 Tushare Token")
    if re.search(r"api\.tushare\.pro/mcp|token=", token, re.I):
        raise ValueError("key.txt 看起来是 MCP Server URL 或 MCP token，不是普通 Pro API Token")
    if re.search(r"\s", token):
        raise ValueError("key.txt 中包含换行或空格，请用复制按钮复制 TOKEN，并确保文件里只有一整串 TOKEN")
    if not re.fullmatch(r"[0-9a-fA-F]+", token):
        raise ValueError("key.txt 不是纯十六进制字符串，请确认没有复制到账号文字、JSON 或其他内容")
    if not 32 <= len(token) <= 128:
        raise ValueError(f"key.txt 当前长度为 {len(token)}，不像 Tushare Pro API Token")
    return token


def check_gitignore_contains_key() -> bool:
    gitignore = PROJECT_ROOT / ".gitignore"
    if not gitignore.is_file():
        return False
    ignored = {
        line.strip()
        for line in gitignore.read_text(encoding="utf-8", errors="ignore").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    }
    return "key.txt" in ignored or "/key.txt" in ignored


def call_stock_basic(token: str) -> dict:
    payload = {
        "api_name": "stock_basic",
        "token": token,
        "params": {
            "exchange": "",
            "list_status": "L",
            "limit": 5,
        },
        "fields": "ts_code,symbol,name,area,industry,list_date",
    }
    response = requests.post(API_URL, json=payload, timeout=30)
    response.raise_for_status()
    return json.loads(response.text)


def main() -> int:
    if not check_gitignore_contains_key():
        print("安全检查失败：.gitignore 尚未忽略 key.txt，请先加入 key.txt 后再验证。")
        return 2

    try:
        token = load_tushare_token()
        result = call_stock_basic(token)
    except Exception as exc:
        print(f"Tushare 验证失败：{exc}")
        print("请在 Tushare 网站的“账号与 TOKEN”页复制 Pro API Token，不要复制 MCP Server 页的 URL/token。")
        return 1

    if result.get("code") != 0:
        print("Tushare 验证失败：接口返回非成功状态。")
        print(f"错误信息：{result.get('msg') or '未知错误'}")
        return 1

    data = result.get("data") or {}
    fields = data.get("fields") or []
    items = data.get("items") or []
    if not items:
        print("Tushare 验证失败：stock_basic 未返回上市公司数据。")
        return 1

    print("Tushare 验证成功：key 可用。")
    print(f"验证接口：stock_basic")
    print(f"返回记录数：{len(items)}")
    print("示例数据：")
    for row in items[:5]:
        record = dict(zip(fields, row))
        print(
            f"- {record.get('ts_code', '')} "
            f"{record.get('name', '')} "
            f"{record.get('industry', '')} "
            f"{record.get('list_date', '')}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
