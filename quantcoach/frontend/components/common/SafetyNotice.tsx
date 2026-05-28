import { ShieldAlert } from "lucide-react";

export function SafetyNotice() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 shrink-0 text-amber-700" size={18} aria-hidden="true" />
        <div>
          <p className="font-bold text-amber-950">Education and interview preparation only</p>
          <p className="mt-1">
            This lab is for education and interview preparation only. It is not investment advice, not a trading system, and does not guarantee future performance.
          </p>
          <p className="mt-1">
            本实验仅用于量化学习与面试训练，不构成投资建议，不是实盘交易系统，也不保证未来表现。
          </p>
        </div>
      </div>
    </div>
  );
}
