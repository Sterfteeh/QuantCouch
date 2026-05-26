from app.schemas import MindMap, MindMapEdge, MindMapNode, TaskType


STAGE_TEMPLATES: dict[TaskType, list[tuple[str, str, str, str]]] = {
    "factor_research": [
        ("data", "数据检查", "stage", "确认价格、收益、停牌、缺失值和股票池。"),
        ("factor", "因子构造", "stage", "用可解释的历史信息生成因子值。"),
        ("label", "未来收益", "stage", "构造 forward_return 作为评价标签，而不是交易信号。"),
        ("ic", "IC / Rank IC", "metric", "检验因子与未来收益的相关性和排序能力。"),
        ("groups", "分组回测", "metric", "观察多空组合、分组单调性和换手率。"),
        ("cost", "成本与滑点", "risk", "加入手续费、滑点和换手成本。"),
        ("explain", "面试表达", "output", "把流程、假设、风险和结论讲清楚。"),
    ],
    "timing_backtest": [
        ("data", "行情数据", "stage", "确认频率、复权价格和可交易时间。"),
        ("signal", "均线信号", "stage", "用均线或趋势指标生成买卖信号。"),
        ("execute", "执行时点", "risk", "设定下一交易日执行，避免同日成交假设。"),
        ("position", "仓位管理", "stage", "定义满仓、空仓或目标仓位。"),
        ("metrics", "回测指标", "metric", "评价收益、夏普、最大回撤和换手。"),
        ("explain", "策略复盘", "output", "说明适用行情、失效场景和改进方向。"),
    ],
    "ml_prediction": [
        ("features", "特征工程", "stage", "构造只依赖历史信息的特征。"),
        ("label", "标签构造", "stage", "定义未来收益预测周期和样本对齐。"),
        ("split", "时间切分", "risk", "使用时间序列训练、验证和测试切分。"),
        ("model", "模型训练", "stage", "训练 LightGBM 或其他监督学习模型。"),
        ("validate", "样本外验证", "metric", "评价预测 IC、分层收益和成本后表现。"),
        ("explain", "模型解释", "output", "解释特征、风险和模型失效原因。"),
    ],
    "pair_trading": [
        ("pair", "选择配对", "stage", "选择具有经济联系和稳定关系的资产。"),
        ("spread", "价差建模", "stage", "估计 hedge ratio 并构造价差。"),
        ("zscore", "z-score 信号", "metric", "用滚动均值和标准差衡量偏离程度。"),
        ("trade", "开平仓规则", "stage", "设计 entry、exit、stop loss 和持有期。"),
        ("cost", "双腿成本", "risk", "考虑两只资产同时交易的成本和滑点。"),
        ("explain", "风险复盘", "output", "说明协整、失效和流动性风险。"),
    ],
    "general_quant_training": [
        ("clarify", "澄清题意", "stage", "明确资产、数据、目标和约束。"),
        ("data", "数据准备", "stage", "检查字段、频率、缺失值和时间戳。"),
        ("strategy", "策略假设", "stage", "把想法变成可验证的信号和规则。"),
        ("backtest", "回测评价", "metric", "用收益、风险和稳定性指标评价结果。"),
        ("risk", "风险检查", "risk", "排查未来函数、成本遗漏和过拟合。"),
        ("explain", "总结表达", "output", "形成面试可讲清的结论。"),
    ],
}


def build_mindmap(task_type: TaskType, title: str) -> MindMap:
    root = MindMapNode(
        id="root",
        label=title,
        type="root",
        description="QuantCoach 识别出的题目类型与训练主线。",
    )
    stage_nodes = [
        MindMapNode(id=node_id, label=label, type=node_type, description=description)
        for node_id, label, node_type, description in STAGE_TEMPLATES[task_type]
    ]

    edges: list[MindMapEdge] = []
    previous_id = "root"
    for node in stage_nodes:
        edges.append(
            MindMapEdge(
                id=f"e-{previous_id}-{node.id}",
                source=previous_id,
                target=node.id,
            )
        )
        previous_id = node.id

    return MindMap(nodes=[root, *stage_nodes], edges=edges)
