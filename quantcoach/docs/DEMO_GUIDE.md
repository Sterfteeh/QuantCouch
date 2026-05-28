# QuantCoach Demo Guide

## 1. 项目一句话介绍

QuantCoach is a training-first quant learning agent for internship preparation. It helps candidates move from problem understanding to data audit, factor evaluation, grouped backtest, robustness checks, out-of-sample validation, interview defense, and progress review.

中文：QuantCoach 是面向量化实习求职者的训练型 Agent 工作台，目标不是直接生成答案，而是训练用户真正理解、验证、解释和答辩量化研究流程。

## 2. 本地启动方式

Backend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Frontend:

```powershell
cd C:\Users\23027\Documents\quantcouch\quantcoach\frontend
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open:

```text
http://127.0.0.1:3000
```

## 3. 推荐演示路径

1. 首页：说明产品定位和 Guided Demo。
2. Data Audit：使用 `factor_sample.csv`，讲字段识别和 leakage 风险。
3. Factor Lab：使用 `factor_lab_sample.csv`，讲 IC / Rank IC。
4. Backtest Lab：使用 `backtest_lab_sample.csv`，讲分组收益和 top-bottom spread。
5. Sensitivity Lab：使用 `backtest_lab_sample.csv`，讲参数敏感性和成本敏感性。
6. OOS Lab：使用 `oos_lab_sample.csv`，讲 train/test 切分和样本外退化。
7. Coach Explain：在任一 Lab 点击 `Explain this result`，讲风险复盘和面试表达。
8. Interview：练习回答，生成 mock score 和 missing points。
9. Progress：查看本地训练画像和最近训练记录。

## 4. 每一步要讲什么

- 首页：QuantCoach 不是代码生成器，而是训练型工作台。
- Data Audit：量化研究先从字段边界开始，标签字段不能直接当特征。
- Factor Lab：IC / Rank IC 用于评价因子与未来收益的横截面关系。
- Backtest Lab：分组回测看单调性和 top-bottom spread，但不是完整交易回测。
- Sensitivity Lab：不能只展示最好参数，要检查多个参数组合是否稳定。
- OOS Lab：训练期选参，测试期验证，防止把历史样本拟合得太好。
- Coach Explain：LLM/Fallback 只解释既有结果，不参与计算。
- Interview：训练如何把策略逻辑、指标、风险和下一步讲清楚。
- Progress：localStorage 记录训练轨迹，形成轻量学习画像。

## 5. 推荐 sample CSV

- Data Audit: `frontend/public/samples/factor_sample.csv`
- Factor Lab: `frontend/public/samples/factor_lab_sample.csv`
- Backtest Lab: `frontend/public/samples/backtest_lab_sample.csv`
- Sensitivity Lab: `frontend/public/samples/backtest_lab_sample.csv`
- OOS Lab: `frontend/public/samples/oos_lab_sample.csv`

## 6. 5 分钟演示脚本

1. 打开首页，用一句话介绍 QuantCoach。
2. 点击 `Guided Demo`，进入 Data Audit 并自动加载 sample。
3. 讲字段识别、future_return 风险和下一步入口。
4. 进入 Factor Lab，点击 `Use sample CSV` 和 `Run Factor Experiment`。
5. 讲 IC / Rank IC 和 future_return 只能用于评价。
6. 进入 OOS Lab，点击 sample 和 run，讲 train/test 退化和 overfitting risk。
7. 点击 `Explain this result`，展示 Coach 面试表达。
8. 打开 Progress，展示训练记录。

## 7. 10 分钟演示脚本

1. 首页：定位、为什么不是 Codex、Safety Boundary。
2. Workspace：输入量化题，展示题型识别、学习步骤、参数、风险、mindmap。
3. Data Audit：展示字段审计和 leakage 风险。
4. Factor Lab：展示 IC / Rank IC。
5. Backtest Lab：展示分组收益、top-bottom spread、cost-adjusted spread。
6. Sensitivity Lab：展示 Stability Score、Positive Ratio、Monotonic Ratio、Cost Sensitive。
7. OOS Lab：展示 train/test split、selected parameter、degradation、passed_oos。
8. Coach Explain：展示 executive summary、risk review、interview answer。
9. Interview：输入项目描述，生成问题，打分回答。
10. Progress：展示本地学习画像和下一题推荐。

## 8. 常见故障

- Backend 没启动：前端会请求失败。启动 `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000`。
- Frontend 请求失败：检查 `NEXT_PUBLIC_API_BASE_URL` 是否指向 `http://127.0.0.1:8000`。
- localStorage 没记录：先完成一次 Lab run 或 Interview score，再刷新 `/progress`。
- OpenAI key 没配置：Coach Explain 默认使用 fallback 模板，不影响 demo。
- CORS 报错：确认 backend `CORS_ORIGINS` 包含 frontend 域名。
