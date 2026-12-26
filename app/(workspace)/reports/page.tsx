"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, ArrowUpRight } from "lucide-react";
type Saved = { url: string; createdAt: string; annualSavings: number };
export default function ReportsPage() {
  const [reports, setReports] = useState<Saved[]>([]);
  useEffect(() => {
    try {
      setReports(
        JSON.parse(localStorage.getItem("tokenwise-saved-reports") || "[]"),
      );
    } catch {}
  }, []);
  const money = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n || 0);
  return (
    <div className="mx-auto max-w-5xl">
      
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Your reports
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Reports saved from this browser. Public links can be shared with anyone.
      </p>
      {reports.length ? (
        <div className="mt-7 space-y-3">
          {reports.map((r, i) => (
            <div
              key={r.url}
              className="flex flex-col justify-between gap-4 rounded-2xl  bg-card p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-surface p-3">
                  <FileText size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    LLM optimization report
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString()} ·{" "}
                    {money(r.annualSavings)} annual savings
                  </p>
                </div>
              </div>
              <Link
                href={r.url}
                target="_blank"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-blue)]"
              >
                Open report <ArrowUpRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl  bg-card px-6 py-14 text-center">
          <FileText className="mx-auto text-subtle-foreground" size={28} />
          <h2 className="mt-4 text-lg font-semibold">No saved reports yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Analyze a workload, then save the result with your email to create a
            shareable report.
          </p>
          <Link
            href="/analyze"
            className="mt-5 inline-flex rounded-full bg-[var(--brand-blue)] px-5 py-3 text-xs font-semibold text-white"
          >
            Analyze a workload
          </Link>
        </div>
      )}
    </div>
  );
}
