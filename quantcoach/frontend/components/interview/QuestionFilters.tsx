import { Badge } from "@/components/ui/Badge";
import type { QuestionCategory, QuestionDifficulty } from "@/lib/types";

type DifficultyFilter = "all" | QuestionDifficulty;
type CategoryFilter = "all" | QuestionCategory;

const difficulties: DifficultyFilter[] = ["all", "easy", "medium", "hard"];
const categories: CategoryFilter[] = [
  "all",
  "strategy_logic",
  "risk_control",
  "metrics",
  "overfitting",
  "data_validity"
];

function filterButtonClass(active: boolean): string {
  return active
    ? "border-slate-950 bg-slate-950 text-white"
    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50";
}

export function QuestionFilters({
  difficulty,
  category,
  onDifficultyChange,
  onCategoryChange,
  visibleCount,
  totalCount
}: {
  difficulty: DifficultyFilter;
  category: CategoryFilter;
  onDifficultyChange: (difficulty: DifficultyFilter) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  visibleCount: number;
  totalCount: number;
}) {
  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Question filters</p>
        <Badge tone="blue">
          {visibleCount}/{totalCount}
        </Badge>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold text-slate-500">Difficulty</p>
        <div className="flex flex-wrap gap-2">
          {difficulties.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onDifficultyChange(item)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${filterButtonClass(difficulty === item)}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold text-slate-500">Category</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onCategoryChange(item)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${filterButtonClass(category === item)}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
