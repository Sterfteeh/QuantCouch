import Link from "next/link";
import { BarChart3, BrainCircuit } from "lucide-react";

export function TopNav() {
  const navItems = [
    { href: "/workspace", label: "Workspace" },
    { href: "/interview", label: "Interview" },
    { href: "/data-audit", label: "Data Audit" },
    { href: "/factor-lab", label: "Factor Lab" },
    { href: "/backtest-lab", label: "Backtest Lab" },
    { href: "/sensitivity-lab", label: "Sensitivity" },
    { href: "/oos-lab", label: "OOS Lab" },
    { href: "/progress", label: "Progress" }
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-2 text-slate-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-white">
            <BrainCircuit size={19} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-bold leading-4">QuantCoach</span>
            <span className="block text-[11px] font-medium text-slate-500">Training Agent</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/workspace"
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <BarChart3 size={16} aria-hidden="true" />
          Start
        </Link>
      </div>
    </header>
  );
}
