import { Bot, UserRound } from "lucide-react";

import type { ChatEntry } from "@/lib/types";

export function ChatMessage({ entry }: { entry: ChatEntry }) {
  const isUser = entry.role === "user";
  const Icon = isUser ? UserRound : Bot;

  return (
    <article className={`flex gap-3 ${isUser ? "flex-row-reverse text-right" : ""}`}>
      <div
        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          isUser ? "bg-blue-600 text-white" : "bg-slate-950 text-white"
        }`}
      >
        <Icon size={17} aria-hidden="true" />
      </div>
      <div
        className={`max-w-[85%] rounded-lg border px-4 py-3 text-sm leading-6 ${
          isUser
            ? "border-blue-100 bg-blue-50 text-blue-950"
            : "border-slate-200 bg-white text-slate-700"
        }`}
      >
        {entry.meta ? <p className="mb-1 text-xs font-semibold text-slate-400">{entry.meta}</p> : null}
        <p>{entry.content}</p>
      </div>
    </article>
  );
}
