from app.schemas import Risk, TaskType


RISK_TEMPLATES: dict[TaskType, list[Risk]] = {
    "factor_research": [
        Risk(
            level="BLOCKER",
            title="未来函数风险",
            description="如果用未来收益、调仓日之后的数据或全样本统计量生成信号，回测结果会失真。",
            mitigation="信号只能使用交易时点之前可观测的数据，并按时间滚动计算标准化和排名。",
        ),
        Risk(
            level="WARNING",
            title="只看收益不看 IC",
            description="单纯展示净值上涨无法说明因子是否稳定解释未来收益。",
            mitigation="同时检查 IC、Rank IC、ICIR、分组单调性和样本外表现。",
        ),
        Risk(
            level="WARNING",
            title="交易成本遗漏",
            description="高换手因子在未扣手续费和滑点时可能看起来有效。",
            mitigation="在组合收益中加入手续费、滑点和换手率敏感性分析。",
        ),
        Risk(
            level="WARNING",
            title="样本外失效",
            description="因子可能只在训练样本或特定市场阶段有效。",
            mitigation="使用时间切分、滚动窗口和不同市场阶段做稳健性验证。",
        ),
    ],
    "timing_backtest": [
        Risk(
            level="BLOCKER",
            title="收盘信号当天成交",
            description="使用当天收盘价计算信号又假设当天收盘成交，会引入不可交易假设。",
            mitigation="设置 execution_delay，默认下一交易日开盘或收盘执行。",
        ),
        Risk(
            level="WARNING",
            title="震荡行情频繁交易",
            description="均线类信号在横盘阶段容易反复开平仓并累积成本。",
            mitigation="检查换手率、加入过滤条件，并做成本敏感性测试。",
        ),
        Risk(
            level="WARNING",
            title="参数过拟合",
            description="只挑选历史表现最好的均线窗口，可能无法在样本外延续。",
            mitigation="使用训练/测试切分、参数网格稳定性和样本外验证。",
        ),
    ],
    "ml_prediction": [
        Risk(
            level="BLOCKER",
            title="标签泄露",
            description="特征中混入未来收益、未来财务数据或全样本变换，会让模型虚假高分。",
            mitigation="按时间点构造特征和标签，所有预处理只在训练窗口拟合。",
        ),
        Risk(
            level="BLOCKER",
            title="随机打乱时间序列",
            description="随机切分会让训练集看到测试期附近的信息，破坏真实预测场景。",
            mitigation="使用时间序列切分、walk-forward 或固定样本外区间。",
        ),
        Risk(
            level="WARNING",
            title="测试集调参",
            description="反复根据测试集调模型会把测试集变成训练过程的一部分。",
            mitigation="保留最终 holdout，调参只使用训练集和验证集。",
        ),
    ],
    "pair_trading": [
        Risk(
            level="WARNING",
            title="相关不等于协整",
            description="两只资产价格高度相关，不代表价差长期均值回归。",
            mitigation="检查协整关系、价差稳定性和滚动 hedge ratio。",
        ),
        Risk(
            level="BLOCKER",
            title="价差不回归",
            description="基本面或市场结构变化会让历史价差关系断裂。",
            mitigation="设置止损、最长持有期，并监控价差分布漂移。",
        ),
        Risk(
            level="WARNING",
            title="阈值过拟合",
            description="entry_zscore 和 exit_zscore 可能只是拟合历史噪声。",
            mitigation="做阈值敏感性分析，并在样本外验证收益和回撤。",
        ),
        Risk(
            level="WARNING",
            title="流动性不足",
            description="双腿交易需要同时成交，流动性差会放大滑点和执行风险。",
            mitigation="加入成交额过滤，并用更保守的滑点和成本假设。",
        ),
    ],
    "general_quant_training": [
        Risk(
            level="WARNING",
            title="题意不清",
            description="如果没有明确资产、频率、目标和评价指标，训练输出会过于泛化。",
            mitigation="先补齐数据字段、交易约束、预测目标和交付物。",
        ),
        Risk(
            level="WARNING",
            title="数据字段不足",
            description="缺少价格、收益、成交量或时间戳会影响策略构造和验证。",
            mitigation="列出必需字段，并标记哪些字段需要用户补充。",
        ),
        Risk(
            level="INFO",
            title="目标变量不明确",
            description="没有说明是预测收益、控制回撤还是解释因子有效性。",
            mitigation="把任务改写成可评估目标，例如 Rank IC、夏普或最大回撤。",
        ),
    ],
}


def build_risks(task_type: TaskType) -> list[Risk]:
    return RISK_TEMPLATES[task_type]
