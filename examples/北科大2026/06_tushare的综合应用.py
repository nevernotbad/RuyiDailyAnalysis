from __future__ import annotations

import json
import re
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

import requests


PROJECT_ROOT = Path(__file__).resolve().parents[2]
KEY_FILE = PROJECT_ROOT / "key.txt"
API_URL = "http://api.tushare.pro"


def check_gitignore_contains_key() -> bool:
    gitignore = PROJECT_ROOT / ".gitignore"
    if not gitignore.is_file():
        return False
    lines = gitignore.read_text(encoding="utf-8", errors="ignore").splitlines()
    ignored = {line.strip() for line in lines if line.strip() and not line.lstrip().startswith("#")}
    return "key.txt" in ignored or "/key.txt" in ignored


def load_token() -> str:
    if not KEY_FILE.is_file():
        raise FileNotFoundError("项目根目录缺少 key.txt，请写入 Tushare Pro API Token")
    token = KEY_FILE.read_text(encoding="utf-8", errors="ignore").strip()
    if not token:
        raise ValueError("key.txt 为空")
    if re.search(r"api.tushare.pro/mcp|token=", token, re.I):
        raise ValueError("key.txt 看起来是 MCP Server URL 或 MCP token，不是普通 Pro API Token")
    if re.search(r"\s", token):
        raise ValueError("key.txt 中包含换行或空格，请用复制按钮复制 TOKEN，并确保文件里只有一整串 TOKEN")
    if not re.fullmatch(r"[0-9a-fA-F]+", token):
        raise ValueError("key.txt 不是纯十六进制字符串，请确认没有复制到账号文字、JSON 或其他内容")
    if not 32 <= len(token) <= 128:
        raise ValueError(f"key.txt 当前长度为 {len(token)}，不像 Tushare Pro API Token")
    return token


def query(token: str, api_name: str, params: dict[str, Any] | None = None, fields: str = "") -> dict[str, Any]:
    payload = {
        "api_name": api_name,
        "token": token,
        "params": params or {},
        "fields": fields,
    }
    response = requests.post(API_URL, json=payload, timeout=30)
    response.raise_for_status()
    result = json.loads(response.text)
    if result.get("code") != 0:
        raise RuntimeError(result.get("msg") or f"Tushare API 返回错误码 {result.get('code')}")
    return result


def rows(result: dict[str, Any]) -> list[dict[str, Any]]:
    data = result.get("data") or {}
    fields = data.get("fields") or []
    items = data.get("items") or []
    return [dict(zip(fields, item)) for item in items]


def main() -> int:
    print("如意量化练习 06：Tushare 综合应用")
    if not check_gitignore_contains_key():
        print("安全检查失败：.gitignore 尚未忽略 key.txt，拒绝读取密钥文件。")
        return 2

    try:
        token = load_token()
    except Exception as exc:
        print(f"Tushare Token 检查失败：{exc}")
        print("请在 Tushare 网站的“账号与 TOKEN”页复制 Pro API Token，不要复制 MCP Server 页的 URL/token。")
        return 2

    try:
        stock_basic = query(
            token,
            "stock_basic",
            {"exchange": "", "list_status": "L", "limit": 10},
            "ts_code,symbol,name,area,industry,list_date",
        )
        end = datetime.now().strftime("%Y%m%d")
        start = (datetime.now() - timedelta(days=14)).strftime("%Y%m%d")
        trade_cal = query(
            token,
            "trade_cal",
            {"exchange": "SSE", "start_date": start, "end_date": end},
            "exchange,cal_date,is_open,pretrade_date",
        )
        daily = query(
            token,
            "daily",
            {"ts_code": "000001.SZ", "start_date": start, "end_date": end},
            "ts_code,trade_date,open,high,low,close,vol,amount",
        )
    except Exception as exc:
        print(f"Tushare 真实调用失败：{exc}")
        return 1

    stock_rows = rows(stock_basic)
    cal_rows = rows(trade_cal)
    daily_rows = rows(daily)
    open_days = [r for r in cal_rows if str(r.get("is_open")) == "1"]

    print("Tushare 真实调用成功。")
    print(f"stock_basic 返回记录：{len(stock_rows)}")
    print(f"trade_cal 返回记录：{len(cal_rows)}，其中交易日：{len(open_days)}")
    print(f"daily(000001.SZ) 返回记录：{len(daily_rows)}")
    print("股票基础信息示例：")
    for item in stock_rows[:5]:
        print(f"- {item.get('ts_code')} {item.get('name')} {item.get('area')} {item.get('industry')} {item.get('list_date')}")
    print("近期日线示例：")
    for item in daily_rows[:5]:
        print(f"- {item.get('trade_date')} 收盘 {item.get('close')} 成交量 {item.get('vol')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
