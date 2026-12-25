"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Share2,
  TrendingDown,
  FileText,
  AlertCircle,
} from "lucide-react";
type Snapshot = { workload: any; result: any; createdAt: string };
const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(n) || 0);
export default function ResultsView() {
  const [data, setData] = useState<Snapshot | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("tokenwise-results");
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);
  if (!data)
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center">
        <AlertCircle className="mx-auto text-subtle-foreground" size={28} />
        <h1 className="mt-4 text-2xl font-semibold">No analysis yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Run a workload analysis to see your cost breakdown here.
        </p>
        <Link
          href="/analyze"
          className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Start analysis
        </Link>
      </div>
    );
  const r = data.result;
  const rows = r.workloads ?? [];
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.15em] text-subtle-foreground">
            Analysis results
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-.05em] sm:text-4xl">
            Your optimization overview.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Generated {new Date(data.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigator.clipboard.writeText(location.href)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-semibold"
          >
            <Share2 size={14} />
            Copy link
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground"
          >
            <Download size={14} />
            Print / PDF
          </button>
        </div>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Current monthly spend", r.currentMonthlyCost, false],
          ["Optimized monthly spend", r.optimizedMonthlyCost, false],
          ["Potential monthly savings", r.monthlySavings, true],
          ["Annual savings", r.annualSavings, true],
        ].map(([t, v, good]: any) => (
          <div
            key={t}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <p className="text-xs text-muted-foreground">{t}</p>
            <p
              className={`mt-3 text-2xl font-semibold tracking-tight ${good ? "text-success" : "text-foreground"}`}
            >
              {money(v)}
            </p>
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Workload breakdown</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Current model versus recommended alternative
            </p>
          </div>
          <TrendingDown className="text-success" />
        </div>
        <div className="mt-5 space-y-3">
          {rows.map((w: any, i: number) => (
            <div
              key={w.workloadId ?? i}
              className="rounded-2xl bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{w.taskType}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {w.originalModel}{" "}
                    <ArrowUpRight className="inline" size={12} />{" "}
                    {w.recommendedModel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    {money(w.optimizedCost)}/mo
                  </p>
                  <p className="text-xs text-success">
                    Save {money(w.monthlySavings)}/mo
                  </p>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                <span>Current: {money(w.currentCost)}</span>
                <span>Reduction: {(w.savingsPercentage ?? 0).toFixed(1)}%</span>
                <span>Model downgrade: {money(w.savings?.modelDowngrade)}</span>
              </div>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-xs font-semibold">Top model options</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(w.recommendations ?? []).slice(0, 3).map((m: any) => (
                    <div
                      key={m.modelId}
                      className="rounded-xl border border-border bg-card p-3"
                    >
                      <p className="text-xs font-semibold">{m.modelName}</p>
                      <p className="mt-1 text-[11px] text-subtle-foreground">
                        {m.qualityTier} · {money(m.monthlyCost)}/mo
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-semibold">Savings by lever</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Attribution returned by the optimizer. Values may be negative if a
          lever increases cost.
        </p>
        <div className="mt-5 space-y-4">
          {Object.entries(r.savings ?? {})
            .filter(([k]) => k !== "total")
            .map(([k, v]: any) => (
              <div key={k}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="capitalize">
                    {k.replace(/([A-Z])/g, " $1")}
                  </span>
                  <b>{money(v)}</b>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-hover">
                  <div
                    className="h-full rounded-full bg-[var(--brand-blue)]"
                    style={{
                      width: `${Math.max(0, Math.min(100, (Math.abs(v) / (Math.abs(r.monthlySavings) || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </section>
      <div className="mt-6 flex items-center justify-between rounded-2xl bg-primary p-5 text-primary-foreground">
        <div>
          <p className="text-sm font-semibold">
            Want to analyze another workload?
          </p>
          <p className="mt-1 text-xs text-primary-foreground/60">
            Start with a fresh usage profile.
          </p>
        </div>
        <Link
          href="/analyze"
          className="rounded-full bg-card px-4 py-2.5 text-xs font-semibold text-foreground"
        >
          New analysis
        </Link>
      </div>
    </div>
  );
}
