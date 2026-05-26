from app.schemas import InterviewQuestion, TaskType


INTERVIEW_TEMPLATES: dict[TaskType, list[InterviewQuestion]] = {
    "factor_research": [
        InterviewQuestion(
            question="你如何判断一个因子是否有效？",
            expected_answer_points=["IC", "Rank IC", "分组单调性", "样本外验证", "交易成本"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="为什么不能只看回测收益曲线？",
            expected_answer_points=["收益可能来自风格暴露", "需要解释力指标", "需要成本和换手", "需要稳健性"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="如何避免因子研究里的未来函数？",
            expected_answer_points=["信号时点对齐", "未来收益只做标签", "滚动标准化", "延迟执行"],
            difficulty="hard",
        ),
    ],
    "timing_backtest": [
        InterviewQuestion(
            question="均线择时策略的信号和执行时点如何对齐？",
            expected_answer_points=["收盘后生成信号", "下一交易日执行", "避免同日收盘成交假设"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="你会用哪些指标评价择时回测？",
            expected_answer_points=["年化收益", "夏普", "最大回撤", "换手率", "胜率", "成本后收益"],
            difficulty="easy",
        ),
        InterviewQuestion(
            question="均线参数看起来有效时，你如何判断不是过拟合？",
            expected_answer_points=["样本外验证", "参数稳定性", "多市场测试", "成本敏感性"],
            difficulty="hard",
        ),
    ],
    "ml_prediction": [
        InterviewQuestion(
            question="为什么量化预测不能随机打乱训练集和测试集？",
            expected_answer_points=["时间依赖", "信息泄露", "真实预测只能使用过去数据", "样本外验证"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="收益预测模型的标签应该如何构造？",
            expected_answer_points=["forward return", "预测周期", "截面或时间序列标签", "交易成本后的目标"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="LightGBM 特征重要性很高是否代表策略一定有效？",
            expected_answer_points=["可能泄露", "需回测验证", "需样本外", "需稳定性和经济解释"],
            difficulty="hard",
        ),
    ],
    "pair_trading": [
        InterviewQuestion(
            question="配对交易为什么要关注协整而不仅是相关系数？",
            expected_answer_points=["相关是短期共同波动", "协整关注长期均衡", "价差均值回归"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="z-score 开平仓阈值如何设计？",
            expected_answer_points=["历史分布", "entry/exit 阈值", "止损", "成本后收益", "参数稳健性"],
            difficulty="medium",
        ),
        InterviewQuestion(
            question="配对交易失效时你会看到哪些信号？",
            expected_answer_points=["价差漂移", "回归速度下降", "止损增多", "hedge ratio 不稳定"],
            difficulty="hard",
        ),
    ],
    "general_quant_training": [
        InterviewQuestion(
            question="拿到一个量化题目时，你第一步会澄清什么？",
            expected_answer_points=["数据字段", "交易频率", "目标指标", "约束条件", "交付物"],
            difficulty="easy",
        ),
        InterviewQuestion(
            question="一个基础回测至少需要避免哪些常见错误？",
            expected_answer_points=["未来函数", "成本遗漏", "时点错配", "样本外缺失"],
            difficulty="medium",
        ),
    ],
}


def build_interview_questions(task_type: TaskType) -> list[InterviewQuestion]:
    return INTERVIEW_TEMPLATES[task_type]
