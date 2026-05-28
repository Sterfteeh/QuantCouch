# QuantCoach Interview Talk Track

## 1. 30 秒项目介绍

QuantCoach 是一个面向量化实习求职者的训练型 Agent 工作台。它不是单纯帮用户生成代码，而是把一道量化题拆成题型识别、数据审计、因子评价、分组回测、参数敏感性、样本外验证、面试答辩和学习画像，让用户真正理解研究流程和风险边界。

## 2. 2 分钟项目介绍

QuantCoach 的目标用户是准备量化研究、量化开发和金融工程实习的学生。很多同学能跑 Python，但讲不清 IC、Rank IC、未来函数、交易成本、过拟合和样本外验证。  

我把产品设计成 training-first 工作台：用户从首页输入题目，Workspace 会生成结构化学习路径；Data Audit 检查 CSV 字段和泄露风险；Factor Lab 做最小 IC 实验；Backtest Lab 做分组收益 demo；Sensitivity Lab 检查参数稳定性；OOS Lab 做训练/测试切分；Interview 页面训练答辩表达；Progress 用 localStorage 汇总训练画像。  

后端用 FastAPI 和 Pydantic 固定 API 合同，计算模块用 pandas 实现可验证的最小量化实验。Coach Explain 默认 fallback 模板，可选接 OpenAI，但 LLM 只解释结果，不参与计算，避免数值幻觉。

## 3. 技术架构说明

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, React Flow, lucide-react, papaparse。
- Backend: FastAPI, Pydantic, pandas, scipy, pytest, uvicorn。
- Storage: browser localStorage for MVP training history。
- Agent layer: deterministic rule engine plus optional Coach Explain provider。
- Safety: LLM never recalculates metrics and never provides investment advice。

## 4. 为什么不是 Codex prompt

Codex 适合生成和修改代码，但 QuantCoach 的重点是训练用户形成研究思维。它把量化题转成结构化流程，要求用户看到参数、风险、指标解释、样本外验证和面试表达。产品的价值不在“给出一段代码”，而在“让用户能解释为什么这段研究可信或不可信”。

## 5. 关键产品设计

- Training-first: 每个模块都服务于学习和面试表达。
- Structured workflow: 从题目到数据、因子、回测、稳健性、样本外和答辩。
- Real quant calculations: IC、Rank IC、分组收益、top-bottom spread、成本调整、参数扫描、OOS degradation。
- Risk education: future_return、look-ahead bias、交易成本、过拟合、小样本和非实盘边界。
- Interview defense: 追问、回答要点、mock scoring、improved answer。
- Progress tracking: localStorage 记录训练历史，生成薄弱项和下一题推荐。

## 6. 技术难点

- Schema 稳定：前端类型与后端 Pydantic schema 对齐，避免页面猜字段。
- 前后端联调：multipart CSV、JSON schema、CORS、fallback 状态和 build 校验。
- Quant metrics: IC / Rank IC、分组回测、成本调整、参数敏感性和 OOS 切分都要可解释。
- Fallback Coach explain: 没有 API key 也要能稳定演示，且不让 LLM 改数值。

## 7. 面试官可能追问与高分回答

### 为什么先不接 LLM？

高分回答：  
我先固定产品流程和 API schema，因为量化学习产品最怕“输出看起来像答案，但指标和风险不可信”。第一阶段用规则引擎和真实最小计算保证可验证，之后再把 LLM 放在解释层，而不是计算层。

### 怎么防止 AI 幻觉？

高分回答：  
LLM 不参与 IC、Rank IC、spread、stability score 等计算；这些由后端 deterministic service 完成。Coach prompt 明确要求不能修改 payload 数值、不能重算指标、不能编造未提供指标。如果 LLM 输出不符合 schema，后端 fallback 到模板解释。

### 怎么保证计算正确？

高分回答：  
每个 Lab 都有 pytest 覆盖：正常样本、缺字段、响应结构、小样本和关键风险提示。计算逻辑保持最小化，例如按 symbol shift 计算因子和 future_return，每个 date 做横截面评价，分组不足时跳过而不是硬算。

### 怎么扩展到真实用户？

高分回答：  
下一步会加后端数据库和用户账号，把 localStorage 历史迁移为长期学习画像；再接真实 LLM semantic scoring，补充后端数据审计、滚动窗口验证和更完整的回测服务。

### 怎么商业化？

高分回答：  
可以从量化实习面试训练切入，做题库、项目答辩、自动评分和学习路径推荐。B2C 面向学生，B2B 可以给高校金融工程课程、求职训练营或量化社团做训练平台。
