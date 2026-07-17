<div align="center">

# 如意量化星盘

**RuyiDailyAnalysis**

一个面向生产实习与二次开发练习的 AI 股票分析工作台，基于开源项目 `daily_stock_analysis` 进行品牌化、界面重构和本地化整理。

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Web%20API-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-MIT-f5c542)](LICENSE)

</div>

## 项目预览

### 宽屏分析工作台

![如意量化星盘首页](docs/assets/readme/home-dashboard.jpg)

### 可定制视觉主题

![如意量化星盘视觉设置](docs/assets/readme/visual-settings.jpg)

## 项目定位

如意量化星盘用于学习和实践“AI + 金融数据 + Web 工作台”的完整工程链路。项目保留原始股票分析流程，并在此基础上完成了品牌化、宽屏布局、视觉背景、界面质感、模型配置和课程示例整理。

它不是一个实盘交易工具，而是一个适合学习源码结构、数据源调用、LLM 分析、报告生成、Web 交互和 GitHub 项目交付的课程实践项目。

## 核心能力

| 模块 | 说明 |
| --- | --- |
| 股票分析 | 支持输入股票代码或名称，生成包含情绪评分、趋势判断、操作建议和风险提示的分析报告 |
| 大盘复盘 | 汇总市场状态、指数表现、情绪指标和复盘结论 |
| AI 问股 | 支持围绕报告继续追问，辅助理解策略、风险和后续观察点 |
| 历史报告 | 查看历史分析记录，支持完整 Markdown 报告阅读 |
| 自选股 | 管理自选列表，批量触发分析任务 |
| 用量监控 | 查看 LLM 调用次数和 Token 消耗 |
| 视觉设置 | 支持浅色/深色主题、默认背景、自定义背景、强调色、字体、字号和玻璃质感 |

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | React、TypeScript、Vite、Tailwind CSS、Lucide Icons |
| 后端 | Python、FastAPI、SQLite、本地任务调度 |
| AI 接入 | OpenAI 兼容接口、DeepSeek、硅基流动等可配置模型渠道 |
| 数据源 | AkShare、Tushare、YFinance、Baostock 等，按配置和可用性降级 |
| 工程化 | Git、GitHub、npm、Python 虚拟环境、可选 Docker / 桌面端构建 |

## 快速开始

### 1. 克隆项目

```bash
git clone git@github.com:nevernotbad/RuyiDailyAnalysis.git
cd RuyiDailyAnalysis
```

### 2. 准备 Python 环境

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

### 3. 准备配置文件

```bash
copy .env.example .env
```

在 `.env` 中配置模型 API Key、模型名称、自选股和可选数据源。不要把 `.env`、密钥、Token 或 Cookie 提交到 GitHub。

### 4. 启动 Web 工作台

```bash
.\.venv\Scripts\python.exe main.py --serve-only --host 127.0.0.1 --port 8000
```

浏览器访问：

```text
http://127.0.0.1:8000
```

## 常用命令

```bash
# 单次分析
python main.py --stocks 600519

# 大盘复盘
python main.py --market-review

# 启动 Web 服务
python main.py --serve-only --host 127.0.0.1 --port 8000

# 前端检查
cd apps/dsa-web
npm run lint
npm run build
```

## 目录结构

```text
RuyiDailyAnalysis/
├── api/                  # FastAPI 路由与接口层
├── apps/dsa-web/         # React Web 工作台
├── apps/dsa-desktop/     # Electron 桌面端相关代码
├── data_provider/        # 行情与数据源适配
├── src/                  # 核心分析、服务、仓储、报告生成
├── examples/             # 课程练习与示例脚本
├── docs/                 # 项目文档与截图资源
├── main.py               # 命令行与服务入口
├── server.py             # Web API 服务入口
└── README.md             # 项目首页说明
```

## 本次二开重点

- 统一品牌为“如意量化星盘 / RuyiDailyAnalysis”
- 重做 Web 首页宽屏布局，固定主导航、顶部栏和任务/自选栏
- 修复设置、用量等页面的滚动问题和侧栏弹层遮挡问题
- 新增浅色/深色默认背景和用户自定义背景
- 新增界面质感设置：强调色、字体、字号、卡片色彩和玻璃模糊
- 整理课程示例、Tushare / AkShare 学习脚本和项目文档库材料

## 学习价值

这个仓库适合用来练习：

- 如何阅读和二次开发大型开源项目
- 如何接入大模型并管理本地配置
- 如何组织 React 前端、FastAPI 后端和 Python 分析任务
- 如何用 GitHub 管理课程项目、截图、README 和提交记录
- 如何在 AI 辅助下完成真实的排错、验证、构建和文档整理

## 文档入口

| 文档 | 说明 |
| --- | --- |
| [完整配置指南](docs/full-guide.md) | 环境变量、模型、通知、数据源、部署细节 |
| [LLM 配置指南](docs/LLM_CONFIG_GUIDE.md) | 大模型渠道与参数说明 |
| [桌面端打包说明](docs/desktop-package.md) | Electron 桌面端构建与打包 |
| [文档索引](docs/INDEX.md) | 更多专题文档 |

## 上游与许可

本仓库基于开源项目 `daily_stock_analysis` 进行课程实践整理和二次开发，保留上游项目的 MIT License 约束。新增的课程文档、示例和品牌化改造仅用于学习、展示和实践。

## 免责声明

本项目仅供学习和研究使用，不构成任何投资建议。股票市场存在风险，任何分析结果都需要人工判断和风险控制，使用本项目产生的投资后果由使用者自行承担。
