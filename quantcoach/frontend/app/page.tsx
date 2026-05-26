"use client";

import { ArrowRight, BrainCircuit, GitBranch, MessagesSquare, Network } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";

const DEFAULT_PROMPT =
  "\u7ed9\u5b9a\u80a1\u7968\u65e5\u9891\u6570\u636e\uff0c\u8bbe\u8ba1\u4e00\u4e2a\u56e0\u5b50\u5e76\u56de\u6d4b\uff0c\u8bc4\u4ef7\u5b83\u662f\u5426\u6709\u6548\u3002";
const CN_DESCRIPTION =
  "\u9762\u5411\u91cf\u5316\u5b9e\u4e60\u6c42\u804c\u8005\u7684\u8bad\u7ec3\u578b Agent \u5de5\u4f5c\u53f0";

const featureCards = [
  {
    title: "Problem Decomposition",
    description: "Detect task type, core concepts, and expected deliverables before writing code.",
    icon: BrainCircuit
  },
  {
    title: "Mind Map",
    description: "Turn the workflow into a visual route covering data, signals, metrics, and risk.",
    icon: Network
  },
  {
    title: "Interview Training",
    description: "Generate follow-up questions and answer points so users can explain the strategy.",
    icon: MessagesSquare
  }
];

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
      <section className="mx-auto grid min-h-[calc(100vh-65px)] max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Badge tone="blue">Quant internship training workspace</Badge>
          <h1 className="mt-6 text-5xl font-black tracking-normal text-slate-950 md:text-7xl">QuantCoach</h1>
          <p className="mt-4 text-2xl font-semibold text-slate-700">Learn Quant Research by Doing</p>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
            {CN_DESCRIPTION}. Paste a quant interview or written-test problem and turn it into a structured learning route.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 rounded-lg border border-slate-200 bg-white p-3 shadow-soft">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={5}
              placeholder={DEFAULT_PROMPT}
              className="w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-4 py-4 text-base leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">Round 2 uses the existing FastAPI rule engine. No LLM is connected yet.</p>
              <Button type="submit" className="sm:w-auto">
                Start Training
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </div>
          </form>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {featureCards.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="shadow-sm">
                  <CardBody className="p-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <h2 className="mt-3 text-sm font-bold text-slate-950">{feature.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-lg bg-gradient-to-br from-blue-200/50 to-violet-200/50 blur-2xl" />
          <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Workspace Preview</p>
                  <h2 className="mt-1 font-bold text-slate-950">Factor Research Training</h2>
                </div>
                <Badge tone="purple">Ready</Badge>
              </div>
            </div>
            <div className="grid gap-4 p-5">
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <GitBranch size={16} aria-hidden="true" />
                  Learning Route
                </div>
                <div className="mt-4 space-y-3">
                  {["Data check", "Factor build", "IC / Rank IC", "Group backtest", "Risk review"].map((item, index) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-xs font-bold text-blue-700">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Parameters</p>
                  <p className="mt-2 text-sm font-bold text-slate-950">lookback_window = 20</p>
                  <p className="mt-1 text-sm text-slate-500">forward_return_horizon = 5</p>
                </div>
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-400">Blocker</p>
                  <p className="mt-2 text-sm font-bold text-red-950">Look-ahead bias</p>
                  <p className="mt-1 text-sm text-red-700">Signals can only use data known before execution.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
