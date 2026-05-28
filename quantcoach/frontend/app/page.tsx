"use client";

import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Database,
  FlaskConical,
  GitBranch,
  GraduationCap,
  Layers3,
  MessageSquareText,
  ShieldAlert,
  SlidersHorizontal
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

const DEFAULT_PROMPT = "给定股票日频数据，设计一个因子并回测，评价它是否有效。";

const workflowCards = [
  {
    title: "Problem Breakdown",
    description: "识别题型、交付物、关键参数和面试考点。",
    href: "/workspace",
    icon: BrainCircuit,
    tone: "blue"
  },
  {
    title: "Data Audit",
    description: "检查 CSV 字段、标签泄露、未来字段和数据边界。",
    href: "/data-audit?demo=1",
    icon: Database,
    tone: "green"
  },
  {
    title: "Factor IC",
    description: "从 close 计算最小动量因子，并解释 IC / Rank IC。",
    href: "/factor-lab",
    icon: FlaskConical,
    tone: "purple"
  },
  {
    title: "Quantile Backtest",
    description: "按因子分组，观察 top-bottom spread 和单调性。",
    href: "/backtest-lab",
    icon: Layers3,
    tone: "orange"
  },
  {
    title: "Sensitivity Analysis",
    description: "扫描窗口、分组数和成本，理解参数稳健性。",
    href: "/sensitivity-lab",
    icon: SlidersHorizontal,
    tone: "blue"
  },
  {
    title: "Out-of-Sample Validation",
    description: "训练期选参，测试期验证，复盘过拟合风险。",
    href: "/oos-lab",
    icon: GitBranch,
    tone: "green"
  },
  {
    title: "Interview Defense",
    description: "练习面试追问、回答要点和规则评分反馈。",
    href: "/interview",
    icon: MessageSquareText,
    tone: "purple"
  },
  {
    title: "Progress Dashboard",
    description: "用 localStorage 记录训练历史和薄弱能力维度。",
    href: "/progress",
    icon: BarChart3,
    tone: "orange"
  }
];

const demoSteps = [
  { step: "Step 1", title: "Start with Data Audit", href: "/data-audit?demo=1" },
  { step: "Step 2", title: "Run Factor Lab", href: "/factor-lab" },
  { step: "Step 3", title: "Run Backtest Lab", href: "/backtest-lab" },
  { step: "Step 4", title: "Run Sensitivity Lab", href: "/sensitivity-lab" },
  { step: "Step 5", title: "Run OOS Lab", href: "/oos-lab" },
  { step: "Step 6", title: "Practice Interview", href: "/interview" },
  { step: "Step 7", title: "Check Progress", href: "/progress" }
];

const safetyItems = ["教育与面试训练用途", "不提供投资建议", "不做真实交易", "不承诺收益", "所有实验都是 training demo"];

function toneClasses(tone: string) {
  return {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
    purple: "bg-violet-50 text-violet-600 border-violet-100",
    orange: "bg-amber-50 text-amber-600 border-amber-100"
  }[tone] ?? "bg-slate-50 text-slate-600 border-slate-100";
}

export default function HomePage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed) {
      return;
    }
    router.push(`/workspace?prompt=${encodeURIComponent(trimmed)}`);
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <section className="grid gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Badge tone="blue">Training-first quant learning agent</Badge>
            <h1 className="mt-5 text-5xl font-black tracking-normal text-slate-950 md:text-7xl">QuantCoach</h1>
            <p className="mt-4 text-2xl font-semibold text-slate-700">
              A training-first quant learning agent for internship preparation.
            </p>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              面向量化实习求职者的训练型 Agent 工作台，帮助用户从题目理解、数据审计、因子评价、回测验证到面试答辩，系统掌握量化研究流程。
            </p>

            <form onSubmit={handleSubmit} className="mt-8 rounded-lg border border-slate-200 bg-white p-3 shadow-soft">
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                rows={5}
                placeholder="粘贴一道量化笔试题，例如：给定股票日频数据，设计一个因子并回测，评价它是否有效。"
                className="w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-4 py-4 text-base leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">Use the workspace for prompt breakdown, or follow the guided demo path through the labs.</p>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" className="sm:w-auto">
                    Start Training
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                  <Link
                    href="/data-audit?demo=1"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Guided Demo
                    <GitBranch size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </form>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white shadow-soft">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Demo Preview</p>
                  <h2 className="mt-1 font-bold text-slate-950">From data to defense</h2>
                </div>
                <Badge tone="green">Showcase Ready</Badge>
              </div>
            </div>
            <div className="grid gap-3 p-5">
              {demoSteps.slice(0, 5).map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{item.step}</span>
                    <span className="mt-1 block text-sm font-bold text-slate-950">{item.title}</span>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" className="text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8">
          <Card>
            <CardHeader eyebrow="Product Workflow" title="One continuous quant training path" />
            <CardBody>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {workflowCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <Link key={card.title} href={card.href} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-lg border ${toneClasses(card.tone)}`}>
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-sm font-black text-slate-950">{card.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
                    </Link>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </section>

        <section className="grid gap-5 py-8 lg:grid-cols-[0.95fr_1.05fr]">
          <Card>
            <CardHeader eyebrow="Positioning" title="Why not just Codex?" />
            <CardBody className="space-y-4 text-sm leading-7 text-slate-600">
              <p>Codex helps generate code.</p>
              <p>
                QuantCoach trains users to understand, validate, explain, and defend quant research. It combines structured learning, real calculations, risk education, and interview practice.
              </p>
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-blue-900">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
                  <GraduationCap size={16} aria-hidden="true" />
                  Training-first design
                </div>
                <p className="mt-2">The product does not stop at an answer. It guides the learner through assumptions, metrics, limits, and interview framing.</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader eyebrow="Demo Path" title="Recommended 5-10 minute walkthrough" />
            <CardBody>
              <div className="grid gap-3 sm:grid-cols-2">
                {demoSteps.map((item) => (
                  <Link key={item.title} href={item.href} className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{item.step}</span>
                    <span className="mt-1 block text-sm font-bold text-slate-950">{item.title}</span>
                  </Link>
                ))}
              </div>
            </CardBody>
          </Card>
        </section>

        <section className="py-8">
          <Card>
            <CardHeader eyebrow="Safety Boundary" title="Training demos, not trading advice" />
            <CardBody>
              <div className="grid gap-3 md:grid-cols-5">
                {safetyItems.map((item) => (
                  <div key={item} className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm font-semibold text-amber-800">
                    <ShieldAlert className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm leading-6 text-slate-600">
                <CheckCircle2 size={16} aria-hidden="true" className="text-emerald-600" />
                All labs are designed for education, interview preparation, and portfolio demonstration.
              </div>
            </CardBody>
          </Card>
        </section>
      </main>
    </AppShell>
  );
}
