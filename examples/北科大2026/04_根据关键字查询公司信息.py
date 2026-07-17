from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd


DATA_FILE = Path(__file__).resolve().parent / "上市公司信息.csv"
OUTPUT_FILE = Path(__file__).resolve().parent / "银行关键字上市公司详细信息.csv"
REQUIRED_COLUMNS = {"股票代码", "股票简称"}


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="如意量化练习 04：根据关键字查询公司详细信息")
    parser.add_argument("keyword", nargs="?", default="银行", help="公司简称关键字，默认 银行")
    return parser


def normalize_ts_code(code: str) -> str:
    code = str(code).zfill(6)
    if code.startswith(("600", "601", "603", "605", "688", "689")):
        return f"{code}.SH"
    if code.startswith(("000", "001", "002", "003", "300", "301")):
        return f"{code}.SZ"
    if code.startswith(("8", "4", "920")):
        return f"{code}.BJ"
    return code


def load_companies() -> pd.DataFrame:
    if not DATA_FILE.is_file():
        raise FileNotFoundError(f"未找到 {DATA_FILE.name}，请先运行 01_获取上市公司信息.py")
    companies = pd.read_csv(DATA_FILE, dtype={"股票代码": "string"})
    missing = REQUIRED_COLUMNS.difference(companies.columns)
    if missing:
        raise ValueError(f"CSV 缺少字段：{', '.join(sorted(missing))}")
    companies["股票代码"] = companies["股票代码"].str.zfill(6)
    companies["Tushare代码"] = companies["股票代码"].map(normalize_ts_code)
    companies["市场"] = companies["Tushare代码"].str.extract(r".(SH|SZ|BJ)$", expand=False).fillna("未知")
    return companies


def main() -> int:
    args = build_parser().parse_args()
    keyword = args.keyword.strip()
    print("如意量化练习 04：以关键字查询公司详细信息")
    if not keyword:
        print("关键字不能为空")
        return 2

    try:
        companies = load_companies()
    except (FileNotFoundError, ValueError, OSError) as exc:
        print(f"读取上市公司信息失败：{exc}")
        return 3

    matched = companies.loc[
        companies["股票简称"].astype("string").str.contains(keyword, case=False, na=False, regex=False),
        ["股票代码", "Tushare代码", "股票简称", "市场"],
    ].reset_index(drop=True)
    if matched.empty:
        print(f"未找到简称包含“{keyword}”的上市公司")
        return 1

    matched.to_csv(OUTPUT_FILE, index=False, encoding="utf-8-sig")
    print(f"关键字“{keyword}”共匹配 {len(matched)} 家上市公司")
    print(f"详细结果已导出：{OUTPUT_FILE}")
    print(matched.to_string(index=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
