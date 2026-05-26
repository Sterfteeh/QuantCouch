from app.schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    KnowledgePoint,
    LearningStep,
    Parameter,
    ProblemCard,
    StudySummary,
    TaskType,
)
from app.services.interview_builder import build_interview_questions
from app.services.mindmap_builder import build_mindmap
from app.services.risk_builder import build_risks


TYPE_KEYWORDS: list[tuple[TaskType, tuple[str, ...]]] = [
    ("factor_research", ("因子", "ic", "rank ic", "分组回测")),
    ("ml_prediction", ("lightgbm", "机器学习", "预测收益", "特征")),
    ("pair_trading", ("配对", "价差", "z-score", "zscore", "协整")),
    ("timing_backtest", ("均线", "择时", "买入", "卖出", "回测")),
]


PROBLEM_CARDS: dict[TaskType, ProblemCard] = {
    "factor_research": ProblemCard(
        title="因子研究题",
        task_type="factor_research",
        difficulty="intermediate",
        summary="这类题要求你从日频或截面数据中构造因子，并验证它是否能解释或预测未来收益。",
        core_goal="建立从数据检查、因子构造、IC 检验、分组回测到风险解释的标准研究流程。",
        expected_deliverables=["数据检查", "因子构造", "IC检验", "分组回测", "风险分析"],
    ),
    "timing_backtest": ProblemCard(
        title="择时回测题",
        task_type="timing_backtest",
        difficulty="beginner",
        summary="这类题关注用价格或指标生成买卖信号，并通过回测评价策略表现。",
        core_goal="清楚定义信号生成、执行时点、仓位和成本，避免把不可交易信号写进回测。",
        expected_deliverables=["信号规则", "执行假设", "仓位曲线", "绩效指标", "回撤分析"],
    ),
    "ml_prediction": ProblemCard(
        title="机器学习预测收益题",
        task_type="ml_prediction",
        difficulty="advanced",
        summary="这类题要求你用特征预测未来收益，并通过严格的时间切分验证模型是否有样本外价值。",
        core_goal="建立不泄露未来信息的特征、标签、训练验证和策略评价流程。",
        expected_deliverables=["特征工程", "标签构造", "时间序列切分", "模型训练", "样本外验证"],
    ),
    "pair_trading": ProblemCard(
        title="配对交易题",
        task_type="pair_trading",
        difficulty="intermediate",
        summary="这类题围绕两只资产的价差关系，设计均值回归交易规则并控制双腿执行风险。",
        core_goal="验证配对关系是否稳定，并把 z-score 信号转化为可交易、可风控的策略。",
        expected_deliverables=["配对选择", "价差建模", "z-score信号", "开平仓规则", "风险控制"],
    ),
    "general_quant_training": ProblemCard(
        title="通用量化训练题",
        task_type="general_quant_training",
        difficulty="beginner",
        summary="题目暂未指向具体经典类型，适合先训练量化研究的通用拆解框架。",
        core_goal="把模糊量化问题改写成数据、信号、回测、风险和表达都清楚的训练任务。",
        expected_deliverables=["题意澄清", "数据需求", "策略假设", "评价指标", "风险清单"],
    ),
}


KNOWLEDGE_TEMPLATES: dict[TaskType, list[KnowledgePoint]] = {
    "factor_research": [
        KnowledgePoint(
            name="因子",
            level="core",
            plain_explanation="因子是用历史可观测数据构造的数值信号，用来解释或预测未来收益差异。",
            formula=None,
            common_mistakes=["因子没有经济含义", "用未来数据参与计算", "忽略截面标准化"],
        ),
        KnowledgePoint(
            name="未来收益",
            level="core",
            plain_explanation="未来收益是用于评价因子预测能力的标签，而不是生成交易信号的输入。",
            formula="future_return_{t+1} = price_{t+1} / price_t - 1",
            common_mistakes=["把 future_return 用作交易信号", "收益窗口和调仓频率不一致"],
        ),
        KnowledgePoint(
            name="IC",
            level="core",
            plain_explanation="IC 衡量某一期因子值与未来收益之间的相关性，用于判断因子解释力。",
            formula="IC_t = corr(factor_t, future_return_{t+1})",
            common_mistakes=["只看单期 IC", "没有检查 IC 均值和稳定性"],
        ),
        KnowledgePoint(
            name="Rank IC",
            level="core",
            plain_explanation="Rank IC 用排序相关衡量因子的截面排序能力，常用于非线性或异常值较多的场景。",
            formula="RankIC_t = corr(rank(factor_t), rank(future_return_{t+1}))",
            common_mistakes=["忽略极端值处理", "把 Rank IC 和收益率等同"],
        ),
        KnowledgePoint(
            name="分组回测",
            level="core",
            plain_explanation="按因子值把股票分组，观察高低组收益是否单调，以验证因子是否有投资价值。",
            formula=None,
            common_mistakes=["只看多头组", "不看单调性", "不扣交易成本"],
        ),
        KnowledgePoint(
            name="交易成本",
            level="supporting",
            plain_explanation="手续费、滑点和冲击成本会吞噬高换手策略收益。",
            formula="net_return = gross_return - turnover * cost_rate",
            common_mistakes=["默认成本为零", "不报告换手率"],
        ),
    ],
    "timing_backtest": [
        KnowledgePoint(
            name="信号生成",
            level="core",
            plain_explanation="把价格或指标规则转成明确的买入、卖出或持仓信号。",
            formula=None,
            common_mistakes=["规则描述模糊", "信号时点和成交时点混在一起"],
        ),
        KnowledgePoint(
            name="均线",
            level="core",
            plain_explanation="均线用于平滑价格并刻画趋势，常见规则是短均线上穿长均线买入。",
            formula="MA_t = mean(price_{t-n+1:t})",
            common_mistakes=["窗口只挑最优历史值", "复权价格处理不一致"],
        ),
        KnowledgePoint(
            name="最大回撤",
            level="core",
            plain_explanation="最大回撤衡量净值从峰值到谷值的最大亏损，是面试中常问的风险指标。",
            formula="MDD = max((peak - equity) / peak)",
            common_mistakes=["只报收益不报回撤", "忽略持有期痛苦程度"],
        ),
        KnowledgePoint(
            name="手续费与滑点",
            level="supporting",
            plain_explanation="择时策略换手越高，成本对结果影响越大。",
            formula=None,
            common_mistakes=["忽略频繁交易成本", "没有做成本敏感性"],
        ),
    ],
    "ml_prediction": [
        KnowledgePoint(
            name="特征工程",
            level="core",
            plain_explanation="从历史行情、基本面或另类数据中构造模型输入，并保证每个特征在预测时点可获得。",
            formula=None,
            common_mistakes=["全样本归一化", "把未来字段混入特征"],
        ),
        KnowledgePoint(
            name="标签构造",
            level="core",
            plain_explanation="标签通常是未来一段时间收益，必须与特征时点严格错开。",
            formula="label_t = return_{t+1:t+h}",
            common_mistakes=["标签 horizon 不清楚", "标签泄露到特征"],
        ),
        KnowledgePoint(
            name="时间序列切分",
            level="core",
            plain_explanation="训练、验证、测试应按时间先后切分，模拟真实预测环境。",
            formula=None,
            common_mistakes=["随机打乱样本", "用测试集调参"],
        ),
        KnowledgePoint(
            name="LightGBM",
            level="supporting",
            plain_explanation="LightGBM 是常用梯度提升树模型，适合表格特征，但仍需要严格防泄露和样本外验证。",
            formula=None,
            common_mistakes=["只看模型分数", "不解释特征和策略收益关系"],
        ),
    ],
    "pair_trading": [
        KnowledgePoint(
            name="价差",
            level="core",
            plain_explanation="价差描述两只资产按 hedge ratio 组合后的偏离程度。",
            formula="spread_t = y_t - beta * x_t",
            common_mistakes=["直接用价格相减", "不更新或验证 hedge ratio"],
        ),
        KnowledgePoint(
            name="z-score",
            level="core",
            plain_explanation="z-score 衡量当前价差偏离滚动均值多少个标准差，用于开平仓信号。",
            formula="z_t = (spread_t - mean(spread)) / std(spread)",
            common_mistakes=["全样本计算均值方差", "阈值只按历史最优选择"],
        ),
        KnowledgePoint(
            name="协整",
            level="core",
            plain_explanation="协整用于判断价差是否存在长期均衡关系，比单纯相关更贴近均值回归逻辑。",
            formula=None,
            common_mistakes=["把相关当协整", "忽略关系失效"],
        ),
        KnowledgePoint(
            name="止损",
            level="supporting",
            plain_explanation="当价差持续发散时，止损能限制单笔交易损失。",
            formula=None,
            common_mistakes=["只设开仓不设退出", "忽略最长持有期"],
        ),
    ],
    "general_quant_training": [
        KnowledgePoint(
            name="数据",
            level="core",
            plain_explanation="量化训练首先要明确数据频率、字段、时间范围和可交易性。",
            formula=None,
            common_mistakes=["字段不清就开始写策略", "忽略缺失值和复权"],
        ),
        KnowledgePoint(
            name="策略",
            level="core",
            plain_explanation="策略要把想法落成明确的信号、仓位和执行规则。",
            formula=None,
            common_mistakes=["只有概念没有规则", "无法复现实验"],
        ),
        KnowledgePoint(
            name="回测",
            level="core",
            plain_explanation="回测用于模拟策略在历史数据上的表现，但必须符合真实交易时点和成本假设。",
            formula=None,
            common_mistakes=["未来函数", "没有成本", "没有样本外"],
        ),
        KnowledgePoint(
            name="风险解释",
            level="supporting",
            plain_explanation="面试不仅看结果，还看你能否说清策略何时失效、为什么失效。",
            formula=None,
            common_mistakes=["只报收益", "不说明限制条件"],
        ),
    ],
}


PARAMETER_TEMPLATES: dict[TaskType, list[Parameter]] = {
    "factor_research": [
        Parameter(name="lookback_window", value="20", meaning="动量或统计因子的回看窗口", risk="窗口过短噪声大，窗口过长反应慢"),
        Parameter(name="forward_return_horizon", value="5", meaning="评价因子预测未来收益的周期", risk="horizon 与调仓频率不一致会导致解释混乱"),
        Parameter(name="rebalance_frequency", value="weekly", meaning="组合调仓频率", risk="频率越高，成本和换手越敏感"),
        Parameter(name="group_count", value="5", meaning="分组回测的组数", risk="组数过多会导致每组样本不足"),
        Parameter(name="transaction_cost", value="0.1%", meaning="单边手续费假设", risk="成本过低会高估高换手因子"),
        Parameter(name="slippage", value="0.05%", meaning="成交滑点假设", risk="忽略滑点会高估真实可交易收益"),
    ],
    "timing_backtest": [
        Parameter(name="ma_window", value="20", meaning="均线窗口", risk="单一最优窗口容易过拟合"),
        Parameter(name="execution_delay", value="1 bar", meaning="信号生成后延迟一个 bar 执行", risk="不延迟会出现同日收盘成交假设"),
        Parameter(name="transaction_cost", value="0.1%", meaning="单边交易手续费", risk="频繁交易时成本会显著侵蚀收益"),
        Parameter(name="slippage", value="0.05%", meaning="执行滑点", risk="流动性差时滑点可能远高于假设"),
        Parameter(name="position_size", value="100%", meaning="买入信号下的目标仓位", risk="满仓会放大回撤和波动"),
    ],
    "ml_prediction": [
        Parameter(name="label_horizon", value="5", meaning="预测未来收益的周期", risk="周期太短噪声高，太长信号衰减"),
        Parameter(name="train_period", value="2016-2021", meaning="模型训练区间", risk="训练期太短会欠拟合市场状态"),
        Parameter(name="test_period", value="2022-2024", meaning="样本外测试区间", risk="测试集被反复调参会失去检验意义"),
        Parameter(name="features", value="price_volume_factors", meaning="价格量价类特征集合", risk="特征必须在预测时点可获得"),
        Parameter(name="model_params", value="lightgbm_default", meaning="第一版模型参数占位", risk="过度调参可能拟合噪声"),
        Parameter(name="random_seed", value="42", meaning="保证训练可复现的随机种子", risk="单一 seed 不能证明结果稳定"),
    ],
    "pair_trading": [
        Parameter(name="lookback_window", value="60", meaning="估计均值、标准差和 hedge ratio 的窗口", risk="窗口太短不稳定，太长反应慢"),
        Parameter(name="entry_zscore", value="2.0", meaning="开仓价差偏离阈值", risk="阈值过低交易频繁，过高机会太少"),
        Parameter(name="exit_zscore", value="0.5", meaning="平仓回归阈值", risk="退出过早或过晚都会影响收益风险"),
        Parameter(name="stop_loss_zscore", value="3.0", meaning="止损阈值", risk="不止损会暴露在价差持续发散中"),
        Parameter(name="transaction_cost", value="0.1%", meaning="双腿交易单边成本", risk="配对交易对成本很敏感"),
        Parameter(name="max_holding_days", value="20", meaning="最长持有天数", risk="长期不回归会占用资金并扩大尾部风险"),
    ],
    "general_quant_training": [
        Parameter(name="data_frequency", value="daily", meaning="默认日频训练场景", risk="频率不清会影响信号和成交假设"),
        Parameter(name="sample_period", value="3-5 years", meaning="建议样本区间", risk="样本过短无法覆盖不同市场阶段"),
        Parameter(name="cost_model", value="simple_bps", meaning="使用基点成本模型", risk="真实冲击成本暂未覆盖"),
        Parameter(name="validation_method", value="time_split", meaning="默认按时间切分验证", risk="随机切分会带来信息泄露"),
    ],
}


SUMMARY_TEMPLATES: dict[TaskType, StudySummary] = {
    "factor_research": StudySummary(
        what_user_should_learn=["因子研究标准流程", "IC 与 Rank IC 的含义", "分组回测和未来函数风险"],
        next_recommended_topic="分组回测与交易成本",
    ),
    "timing_backtest": StudySummary(
        what_user_should_learn=["信号和执行时点对齐", "均线策略回测框架", "最大回撤和成本敏感性"],
        next_recommended_topic="择时策略的样本外验证",
    ),
    "ml_prediction": StudySummary(
        what_user_should_learn=["收益标签构造", "时间序列切分", "特征泄露防控和样本外验证"],
        next_recommended_topic="机器学习因子模型与 walk-forward 验证",
    ),
    "pair_trading": StudySummary(
        what_user_should_learn=["价差和 hedge ratio", "z-score 开平仓", "协整与价差失效风险"],
        next_recommended_topic="协整检验与配对交易风控",
    ),
    "general_quant_training": StudySummary(
        what_user_should_learn=["量化题目澄清框架", "从数据到策略再到风险的表达路径", "基础回测常见错误"],
        next_recommended_topic="选择一个具体题型继续训练：因子、择时、机器学习或配对交易",
    ),
}


def detect_task_type(user_input: str) -> TaskType:
    normalized = user_input.lower()
    for task_type, keywords in TYPE_KEYWORDS:
        if any(keyword in normalized for keyword in keywords):
            return task_type
    return "general_quant_training"


def _build_learning_steps(task_type: TaskType) -> list[LearningStep]:
    titles_by_type: dict[TaskType, list[tuple[str, str, str, str]]] = {
        "factor_research": [
            ("理解题目与交付物", "明确要交付数据检查、因子构造、IC、分组回测和风险分析。", "先定义交付物，后面的代码和指标才不会散。", "Problem Card"),
            ("检查数据与时间对齐", "确认日频价格、收益、股票池、缺失值和可交易性。", "大部分回测错误来自数据和时点没有对齐。", "Data Checklist"),
            ("构造因子与未来收益", "用历史窗口生成因子，用未来收益作为评价标签。", "因子是信号，未来收益是标签，两者不能混用。", "Factor Dataset"),
            ("计算 IC 与 Rank IC", "按日期计算截面相关并汇总均值、稳定性和 ICIR。", "IC 能解释因子是否真的有预测能力。", "IC Report"),
            ("做分组回测与风险解释", "观察分组单调性、多空收益、成本后表现和样本外稳定性。", "面试官更关心你是否知道结果为什么可信。", "Backtest Review"),
        ],
        "timing_backtest": [
            ("定义信号规则", "明确均线窗口、买卖条件和持仓状态。", "模糊规则无法复现，也无法被面试官追问。", "Signal Spec"),
            ("设置执行假设", "信号生成后延迟一个 bar 执行，并加入手续费和滑点。", "执行时点决定回测是否真实可交易。", "Execution Plan"),
            ("生成仓位和收益", "根据仓位计算策略收益、净值和换手。", "仓位路径是回测结果的核心中间产物。", "Equity Curve Inputs"),
            ("评价风险收益", "检查年化收益、夏普、最大回撤、胜率和成本敏感性。", "择时策略不能只看收益，还要看回撤和稳定性。", "Performance Report"),
        ],
        "ml_prediction": [
            ("定义预测目标", "确定 label_horizon 和收益标签，说明预测的是截面还是时间序列。", "目标不清会导致特征、模型和评价指标全部错位。", "Label Spec"),
            ("构造无泄露特征", "所有特征只使用预测时点之前可获得的数据。", "特征泄露会让模型分数失去意义。", "Feature Matrix"),
            ("按时间切分样本", "建立训练、验证和测试区间，避免随机打乱。", "量化预测要模拟真实未来。", "Time Split"),
            ("训练并样本外验证", "训练模型后评价预测 IC、分层收益和成本后表现。", "模型分数必须转化为投资价值验证。", "Validation Report"),
        ],
        "pair_trading": [
            ("选择配对资产", "说明配对的经济逻辑、相关性和可交易性。", "没有经济联系的配对更容易失效。", "Pair Rationale"),
            ("估计价差和 z-score", "计算 hedge ratio、价差、滚动均值和标准差。", "交易信号来自价差偏离，而不是价格本身。", "Spread Signal"),
            ("制定开平仓和风控", "设置 entry、exit、stop loss 和最长持有期。", "均值回归策略必须处理不回归场景。", "Trading Rules"),
            ("回测双腿收益", "纳入两只资产的交易成本、滑点和资金占用。", "配对交易真实收益对执行细节敏感。", "Pair Backtest"),
        ],
        "general_quant_training": [
            ("澄清题目", "补齐资产范围、数据频率、目标指标和限制条件。", "题意越清楚，后续训练越像真实面试。", "Clarified Prompt"),
            ("拆成量化流程", "把问题拆成数据、信号、回测、风险和表达。", "这是大多数量化题的共同骨架。", "Workflow"),
            ("定义评价指标", "选择收益、风险、稳定性或预测能力指标。", "没有指标就无法判断方案是否有效。", "Metric Plan"),
            ("准备面试表达", "总结假设、结果、风险和下一步改进。", "面试要证明你理解流程，而不只是会写代码。", "Interview Summary"),
        ],
    }

    return [
        LearningStep(
            id=f"step_{index}",
            title=title,
            description=description,
            why_it_matters=why_it_matters,
            output=output,
            status="ready",
        )
        for index, (title, description, why_it_matters, output) in enumerate(titles_by_type[task_type], start=1)
    ]


def analyze_problem(payload: AnalyzeRequest) -> AnalyzeResponse:
    task_type = detect_task_type(payload.user_input)
    problem_card = PROBLEM_CARDS[task_type]

    return AnalyzeResponse(
        problem_card=problem_card,
        knowledge_points=KNOWLEDGE_TEMPLATES[task_type],
        learning_steps=_build_learning_steps(task_type),
        parameters=PARAMETER_TEMPLATES[task_type],
        risks=build_risks(task_type),
        mindmap=build_mindmap(task_type, problem_card.title),
        interview_questions=build_interview_questions(task_type),
        study_summary=SUMMARY_TEMPLATES[task_type],
    )
