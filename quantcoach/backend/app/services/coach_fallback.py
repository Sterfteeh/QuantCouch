from __future__ import annotations

from typing import Any

from app.schemas import (
    CoachExplainResponse,
    CoachExplanationBlock,
    CoachInterviewAnswer,
    CoachMode,
    CoachRiskReviewItem,
    CoachSourceType,
)


DISCLAIMER = "QuantCoach 仅用于量化学习和面试训练；解释基于已有 payload，不重新计算指标，不提供投资建议、荐股建议或实盘买卖信号。"


def _payload_risks(payload: dict[str, Any]) -> list[CoachRiskReviewItem]:
    raw_risks = payload.get("risks")
    if not isinstance(raw_risks, list):
        return []

    risks: list[CoachRiskReviewItem] = []
    for item in raw_risks[:4]:
        if not isinstance(item, dict):
            continue
        level = item.get("level", "WARNING")
        if level not in {"INFO", "WARNING", "BLOCKER"}:
            level = "WARNING"
        title = str(item.get("title", "结果解释风险"))
        description = str(item.get("description") or item.get("mitigation") or "需要结合样本、成本和执行约束谨慎解释。")
        risks.append(
            CoachRiskReviewItem(
                level=level,
                title=title,
                explanation=description,
                mitigation="在面试和研究汇报中说明该风险的边界，并补充样本外验证、成本假设和数据可得性检查。",
            )
        )
    return risks


def _base_interview_answer(short_answer: str, structured_answer: str) -> CoachInterviewAnswer:
    return CoachInterviewAnswer(
        short_answer=short_answer,
        structured_answer=structured_answer,
        possible_followups=[
            "这个结论是否在样本外仍然成立？",
            "交易成本、滑点和流动性会如何影响结果？",
            "你如何避免未来函数和参数过拟合？",
        ],
        weak_points_to_prepare=[
            "不要只背指标名称，要能解释指标为什么对应题目目标。",
            "主动说明样本、成本、执行和稳定性限制。",
            "避免把教学 demo 说成可直接交易的策略。",
        ],
    )


def _data_audit_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    risk_items = _payload_risks(payload) or [
        CoachRiskReviewItem(
            level="WARNING",
            title="字段审计不能替代完整数据治理",
            explanation="仅凭字段名和预览行无法确认全量缺失值、异常值、复权处理和停牌状态。",
            mitigation="下一步应检查全量缺失率、重复记录、价格异常和标签字段边界。",
        )
    ]
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary="这份数据审计用于判断 CSV 是否具备量化训练的基本字段，并识别可能的数据泄露和回测限制。",
        learning_explanation=[
            CoachExplanationBlock(title="字段是否支持量化任务", content="优先确认 date、symbol/code、close 和 volume 等字段；缺少 date 或 close 会直接影响时间序列切分和收益计算。"),
            CoachExplanationBlock(title="不能过度解读的地方", content="字段名审计不能证明数据质量合格，也不能证明策略有效；它只是进入 Factor Lab 或 Backtest Lab 前的第一道检查。"),
        ],
        risk_review=risk_items,
        interview_answer=_base_interview_answer(
            "我会先检查时间、资产、价格、成交量和标签字段，并明确哪些字段只能作为标签不能作为特征。",
            "第一步看 date 是否支持严格时间切分，第二步看 symbol 和 close 是否支持横截面或时间序列收益计算，第三步识别 future_return、target、label 这类潜在泄露字段。最后说明字段审计只是数据可用性检查，不能替代完整回测。",
        ),
        next_steps=["补充必要字段或清理泄露字段", "进入 Factor Lab 做最小因子评价", "检查全量缺失值、重复记录和异常价格"],
        disclaimer=DISCLAIMER,
    )


def _factor_lab_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    metrics = payload.get("metrics") if isinstance(payload.get("metrics"), dict) else {}
    risk_items = _payload_risks(payload)
    risk_items.append(
        CoachRiskReviewItem(
            level="BLOCKER",
            title="future_return 只能用于评价",
            explanation="future_return 是未来一期收益，只能用于计算 IC 或检验因子效果，不能作为建仓信号。",
            mitigation="信号必须只使用交易时点之前可观测的数据，评价阶段再使用未来收益。",
        )
    )
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary=f"Factor Lab 已完成一个最小因子评价。IC 均值为 {metrics.get('ic_mean', 'N/A')}，Rank IC 均值为 {metrics.get('rank_ic_mean', 'N/A')}；这些指标只能说明样本内相关性线索，不能代表完整交易收益。",
        learning_explanation=[
            CoachExplanationBlock(title="IC / Rank IC 说明什么", content="IC 衡量因子值和未来收益的横截面相关性，Rank IC 更关注排序关系；两者用于评价因子是否有预测线索。"),
            CoachExplanationBlock(title="不能过度解读的地方", content="该实验没有分组回测、交易成本、换手率、样本外验证和组合约束，因此不能说策略已经可交易。"),
        ],
        risk_review=risk_items[:5],
        interview_answer=_base_interview_answer(
            "这是一个最小因子评价，我会用 IC、Rank IC 和未来函数检查来说明因子是否有初步信号。",
            "我先定义因子和预测周期，再用未来收益只做评价，计算 IC 和 Rank IC 判断横截面相关性。然后我会补充说明这不是完整回测，还需要分组单调性、交易成本、换手率和样本外验证。",
        ),
        next_steps=["进入 Backtest Lab 检查分组收益", "加入交易成本和换手率假设", "做样本外验证或滚动窗口检查"],
        disclaimer=DISCLAIMER,
    )


def _backtest_lab_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    spread = payload.get("spread_metrics") if isinstance(payload.get("spread_metrics"), dict) else {}
    risk_items = _payload_risks(payload)
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary=f"Backtest Lab 展示了分组收益和 Top-Bottom Spread。当前 top-bottom spread 为 {spread.get('top_bottom_spread', 'N/A')}，成本调整后为 {spread.get('cost_adjusted_spread', 'N/A')}，单调性为 {spread.get('is_monotonic', 'N/A')}。",
        learning_explanation=[
            CoachExplanationBlock(title="Top-Bottom Spread 说明什么", content="它比较高因子组和低因子组未来平均收益差异，用来观察因子排序是否带来分层收益。"),
            CoachExplanationBlock(title="为什么看交易成本", content="如果成本调整后 spread 明显变弱或转负，说明因子收益可能被交易摩擦吞噬。"),
            CoachExplanationBlock(title="不能过度解读的地方", content="分组回测不是完整交易回测，没有真实持仓、调仓、滑点、流动性和风控约束。"),
        ],
        risk_review=risk_items
        or [
            CoachRiskReviewItem(level="WARNING", title="分组回测不是完整交易回测", explanation="它只验证因子分层效果，不代表真实可交易收益。", mitigation="补充换手率、成本、滑点、权重和样本外检验。")
        ],
        interview_answer=_base_interview_answer(
            "我会用分组单调性和 top-bottom spread 判断因子是否有排序能力，并说明交易成本后的结果。",
            "我的表达会先讲因子如何分组，再讲高低组收益差和单调性，接着解释成本调整后 spread 是否仍然稳定。最后强调这只是教学分组回测，不是完整交易系统。",
        ),
        next_steps=["进入 Sensitivity Lab 扫描参数稳定性", "加入调仓频率和换手率", "做样本外验证"],
        disclaimer=DISCLAIMER,
    )


def _sensitivity_lab_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    summary = payload.get("summary_metrics") if isinstance(payload.get("summary_metrics"), dict) else {}
    risk_items = _payload_risks(payload)
    risk_items.insert(
        0,
        CoachRiskReviewItem(
            level="WARNING",
            title="参数过拟合风险",
            explanation="如果只有少数组合表现好，策略可能依赖特定窗口、分组数或成本假设。",
            mitigation="用样本外验证、滚动窗口和更长样本区间检查结论是否稳定。",
        ),
    )
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary=f"Sensitivity Lab 的 Stability Score 为 {summary.get('stability_score', 'N/A')}，Positive Ratio 为 {summary.get('positive_ratio', 'N/A')}，Monotonic Ratio 为 {summary.get('monotonic_ratio', 'N/A')}，成本敏感性为 {summary.get('cost_sensitive', 'N/A')}。",
        learning_explanation=[
            CoachExplanationBlock(title="Stability Score 说明什么", content="它把正收益比例、单调比例、成本敏感性和可计算样本覆盖综合成一个稳健性提示。"),
            CoachExplanationBlock(title="参数敏感性如何用于面试", content="面试中不要只展示最优参数，要说明多个参数组合是否一致，以及结果是否被交易成本快速侵蚀。"),
        ],
        risk_review=risk_items[:5],
        interview_answer=_base_interview_answer(
            "我会用参数扫描说明策略不是只在某一个窗口或成本假设下有效，并主动讨论过拟合风险。",
            "我先展示不同 momentum window、group count 和 transaction cost 下的 cost-adjusted spread，再用 Positive Ratio 和 Monotonic Ratio 判断稳定性。如果 Stability Score 不高，我会说明需要样本外验证和滚动窗口，而不是把最佳组合当成最终结论。",
        ),
        next_steps=["做样本外验证", "加入滚动窗口稳定性检查", "扩大样本区间并加入真实成本假设"],
        disclaimer=DISCLAIMER,
    )


def _workspace_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    problem_card = payload.get("problem_card") if isinstance(payload.get("problem_card"), dict) else {}
    risk_items = _payload_risks(payload)
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary=f"这是一道 {problem_card.get('title', '量化训练题')}，重点是把题型、交付物、关键参数和风险边界讲清楚。",
        learning_explanation=[
            CoachExplanationBlock(title="学习路径", content="先识别题型和目标，再拆数据、信号、评价指标、回测假设和风险复盘。"),
            CoachExplanationBlock(title="不能跳过的环节", content="不要只给代码或收益，要解释参数、未来函数、成本、样本外和面试表达。"),
        ],
        risk_review=risk_items
        or [
            CoachRiskReviewItem(level="WARNING", title="题意和数据边界不清", explanation="如果字段、预测周期和评价目标不清，答案容易变成泛泛代码。", mitigation="先写清楚输入、输出、预测周期和评价指标。")
        ],
        interview_answer=_base_interview_answer(
            "我会先拆题型、交付物和风险，再给出可验证的研究流程。",
            "回答时我会按数据检查、信号构造、评价指标、回测假设、风险复盘和样本外验证来组织，而不是直接跳到代码。",
        ),
        next_steps=["完成一个最小实验", "用面试语言复述策略逻辑", "补充风险和样本外验证"],
        disclaimer=DISCLAIMER,
    )


def _interview_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    risk_items = _payload_risks(payload)
    missing_points = payload.get("missingPoints") or payload.get("missing_points") or []
    missing_text = "、".join(missing_points) if isinstance(missing_points, list) else "关键指标、风险和样本外验证"
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary="这份面试复盘聚焦回答是否覆盖期望要点、表达是否清楚、风险意识是否充分。",
        learning_explanation=[
            CoachExplanationBlock(title="回答缺口", content=f"当前需要重点补充：{missing_text}。"),
            CoachExplanationBlock(title="更强表达方式", content="用定义、方法、结果、风险、下一步五段式表达，会比零散罗列关键词更像真实面试回答。"),
        ],
        risk_review=risk_items
        or [
            CoachRiskReviewItem(level="INFO", title="回答可能缺少结构", explanation="如果只列概念，面试官难以判断你是否真的做过完整研究。", mitigation="用一段结构化回答串起目标、方法、指标和风险。")
        ],
        interview_answer=_base_interview_answer(
            "我会先给结论，再解释方法、评价指标、风险和下一步验证。",
            "更好的回答结构是：先一句话说明策略或问题目标，再讲数据和信号如何构造，然后讲评价指标，接着主动提未来函数、过拟合、成本和样本外风险，最后说明下一步怎么验证。",
        ),
        next_steps=["补齐缺失要点", "练习 60 秒结构化表达", "针对追问准备风险和改进方案"],
        disclaimer=DISCLAIMER,
    )


def _oos_lab_response(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any]) -> CoachExplainResponse:
    generalization = payload.get("generalization") if isinstance(payload.get("generalization"), dict) else {}
    selected = payload.get("selected_parameter") if isinstance(payload.get("selected_parameter"), dict) else {}
    risk_items = _payload_risks(payload)
    risk_items.insert(
        0,
        CoachRiskReviewItem(
            level="WARNING",
            title="Out-of-sample degradation risk",
            explanation=(
                "Train performance can look strong while test performance weakens. "
                "That gap is a practical warning sign for parameter overfitting."
            ),
            mitigation="Do not tune on the test period. Add rolling windows, longer samples, and stricter cost assumptions.",
        ),
    )
    return CoachExplainResponse(
        source_type=source_type,
        mode=mode,
        provider="fallback",
        executive_summary=(
            "OOS Lab selected momentum_window="
            f"{selected.get('momentum_window', 'N/A')} on the train split. "
            f"passed_oos={generalization.get('passed_oos', 'N/A')}, "
            f"overfitting_risk={generalization.get('overfitting_risk', 'N/A')}. "
            "Use this as a learning diagnostic, not as a trading conclusion."
        ),
        learning_explanation=[
            CoachExplanationBlock(
                title="Why out-of-sample validation matters",
                content=(
                    "The train period is used to choose a parameter, while the test period checks whether the same parameter still works on later data."
                ),
            ),
            CoachExplanationBlock(
                title="How to read degradation",
                content=(
                    "Degradation compares train cost-adjusted spread with test cost-adjusted spread. A large drop means the selected parameter may be too tailored to history."
                ),
            ),
            CoachExplanationBlock(
                title="How to say it in an interview",
                content=(
                    "Explain the split first, then the selection metric, then whether the test result stayed positive and monotonic, and finally the remaining limits."
                ),
            ),
        ],
        risk_review=risk_items[:5],
        interview_answer=_base_interview_answer(
            "I select parameters only on train data and evaluate the same parameter on test data to check whether the result generalizes.",
            (
                "I split the sample by date, scan momentum windows on the train period, select the window with the highest train cost-adjusted spread, "
                "and then evaluate that exact window on the test period. If the test cost-adjusted spread turns negative or monotonicity disappears, "
                "I treat it as overfitting risk rather than a tradable result."
            ),
        ),
        next_steps=[
            "Run rolling-window validation",
            "Use a longer sample with more regimes",
            "Reduce parameter search breadth",
            "Stress test costs and liquidity assumptions",
        ],
        disclaimer=DISCLAIMER,
    )


def build_fallback_explanation(source_type: CoachSourceType, mode: CoachMode, payload: dict[str, Any] | None = None) -> CoachExplainResponse:
    safe_payload = payload or {}
    builders = {
        "data_audit": _data_audit_response,
        "factor_lab": _factor_lab_response,
        "backtest_lab": _backtest_lab_response,
        "sensitivity_lab": _sensitivity_lab_response,
        "oos_lab": _oos_lab_response,
        "workspace": _workspace_response,
        "interview": _interview_response,
    }
    return builders[source_type](source_type, mode, safe_payload)
