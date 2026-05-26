import type { ReactNode } from "react";

export function Card({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur ${className}`}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  eyebrow,
  action,
  className = ""
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 ${className}`}>
      <div>
        {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{eyebrow}</p> : null}
        <h2 className="mt-1 text-base font-semibold text-slate-950">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function CardBody({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
