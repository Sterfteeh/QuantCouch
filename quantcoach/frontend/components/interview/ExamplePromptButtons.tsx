import { Button } from "@/components/ui/Button";

const EXAMPLES = [
  {
    label: "Factor Research",
    prompt: "给定股票日频数据，设计一个因子并回测，评价它是否有效。"
  },
  {
    label: "ML Prediction",
    prompt: "使用 LightGBM 预测未来收益，并说明如何避免过拟合。"
  },
  {
    label: "Pair Trading",
    prompt: "给定两个 ETF 的历史价格，设计价差回归策略并回测。"
  }
];

export function ExamplePromptButtons({
  onSelect
}: {
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Example prompts</p>
      <div className="grid gap-2">
        {EXAMPLES.map((example) => (
          <Button
            key={example.label}
            type="button"
            variant="secondary"
            className="justify-start text-left"
            onClick={() => onSelect(example.prompt)}
          >
            {example.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
