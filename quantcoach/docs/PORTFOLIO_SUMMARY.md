# QuantCoach Portfolio Summary

## 1. 项目标题

QuantCoach - Training-first Quant Learning Agent

## 2. 项目定位

面向量化实习求职者和量化初学者的学习型 Agent 工作台，帮助用户从题目理解、数据审计、因子评价、回测验证到面试答辩，系统训练量化研究能力。

## 3. 核心功能

- 题目拆解与学习流程生成。
- React Flow 思维导图。
- CSV 数据字段审计。
- 因子 IC / Rank IC 实验。
- 分组回测教学 demo。
- 参数敏感性分析。
- 样本外验证 demo。
- Coach Explain 风险复盘与面试表达。
- 面试问答训练与 mock scoring。
- localStorage 学习画像。

## 4. 技术栈

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, React Flow, papaparse, lucide-react。
- Backend: FastAPI, Pydantic, pandas, scipy, pytest, uvicorn。
- Storage: browser localStorage。
- Agent: rule engine + fallback Coach explain + optional OpenAI provider。

## 5. 量化模块

- Factor Lab: momentum factor, future return, IC, Rank IC。
- Backtest Lab: quantile groups, group returns, top-bottom spread, cost-adjusted spread。
- Sensitivity Lab: momentum window, group count, transaction cost scan, stability score。
- OOS Lab: train/test split, train parameter selection, test validation, degradation, overfitting risk。

## 6. Agent 模块

- `/api/analyze`: 规则引擎题型识别和结构化训练 JSON。
- `/api/coach/explain`: 解释已有结果，输出 learning explanation、risk review、interview answer 和 next steps。
- 默认 fallback，OpenAI 可选；LLM 不参与数值计算。

## 7. 当前限制

- 没有真实交易系统。
- 没有数据库和登录。
- localStorage 只在本机浏览器有效。
- 默认没有真实 LLM semantic scoring。
- 实验是教学 demo，不提供投资建议。
- 暂未实际部署。

## 8. 下一步路线

1. 实际部署到 Vercel + Render/Railway/Fly.io。
2. 增加截图和演示视频。
3. 增加 LLM 面试语义评分。
4. 增强后端数据审计。
5. 增加滚动窗口验证和更完整回测。

## 9. 简历项目描述中文版本

QuantCoach：独立设计并实现面向量化实习求职者的训练型 Agent 工作台，使用 Next.js + TypeScript + Tailwind 构建前端，FastAPI + Pydantic + pandas 构建后端。系统支持题目拆解、CSV 数据审计、因子 IC/Rank IC 计算、分组回测、参数敏感性分析、样本外验证、面试答辩训练和 localStorage 学习画像。通过稳定 JSON schema 和 pytest 测试保证前后端合同与量化计算可靠性，并设计 fallback Coach explain 避免 LLM 参与数值计算。

## 10. Resume Project Description - English

QuantCoach: Built a training-first quant learning agent for internship preparation using Next.js, TypeScript, Tailwind CSS, FastAPI, Pydantic, and pandas. The platform supports structured problem decomposition, CSV data audit, factor IC/Rank IC evaluation, quantile backtest demos, parameter sensitivity analysis, out-of-sample validation, interview defense practice, and local learning progress tracking. Designed stable JSON API contracts, pytest-covered quant services, and an explanation-only Coach layer that prevents LLMs from modifying or recomputing numeric results.
