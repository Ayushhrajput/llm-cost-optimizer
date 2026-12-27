"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Share2,
  TrendingDown,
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
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("10k-50k");
  const [priceAlert, setPriceAlert] = useState(false);
  const [capacityConsultation, setCapacityConsultation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedUrl, setSavedUrl] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("tokenwise-results");
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);
  const handleDownloadPDF = async () => {
    if (!data || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let y = 18;
      const addPageIfNeeded = (height = 8) => {
        if (y + height > pageHeight - margin) { pdf.addPage(); y = 18; }
      };
      const write = (value: unknown, size = 10, bold = false, color: [number, number, number] = [29, 29, 31]) => {
        const text = String(value ?? "");
        pdf.setFont("helvetica", bold ? "bold" : "normal");
        pdf.setFontSize(size);
        pdf.setTextColor(...color);
        const lines = pdf.splitTextToSize(text, contentWidth);
        const height = lines.length * (size * 0.42) + 2;
        addPageIfNeeded(height);
        pdf.text(lines, margin, y);
        y += height;
      };
      const moneyText = (value: number) => money(value);
      write("TOKENWISE", 9, true, [0, 113, 227]);
      write("LLM cost optimization report", 20, true);
      write(`Generated ${new Date(data.createdAt).toLocaleString()}`, 9, false, [110, 110, 115]);
      y += 5;
      const result = data.result;
      write(`Current monthly spend: ${moneyText(result.currentMonthlyCost)}`, 12, true);
      write(`Optimized monthly spend: ${moneyText(result.optimizedMonthlyCost)}`, 12, true);
      write(`Potential monthly savings: ${moneyText(result.monthlySavings)}`, 12, true, [22, 132, 91]);
      write(`Potential annual savings: ${moneyText(result.annualSavings)}`, 12, true, [22, 132, 91]);
      y += 5;
      write("Workload breakdown", 15, true);
      for (const [index, row] of (result.workloads ?? []).entries()) {
        addPageIfNeeded(30);
        write(`Workload ${index + 1} · ${row.taskType}`, 11, true);
        write(`${row.originalModel} → ${row.recommendedModel}`, 10, true);
        write(`Current: ${moneyText(row.currentCost)} · Optimized: ${moneyText(row.optimizedCost)} · Savings: ${moneyText(row.monthlySavings)} / month`, 9);
        write(row.reason || "Recommendation based on the selected quality tier and model pricing.", 9);
        const input = data.workload.lines?.find((line: any) => line.id === row.workloadId);
        if (input) write(`${Number(input.requestsPerMonth).toLocaleString()} requests/month · ${Number(input.inputTokens).toLocaleString()} input tokens · ${Number(input.outputTokens).toLocaleString()} output tokens`, 8, false, [110, 110, 115]);
        y += 3;
      }
      write("Savings by lever", 15, true);
      for (const [key, value] of Object.entries(result.savings ?? {})) {
        if (key === "total") continue;
        write(`${key.replace(/([A-Z])/g, " $1")}: ${moneyText(Number(value))} / month`, 9);
      }
      y += 5;
      write("Assumptions", 12, true);
      write("Estimates use the model catalog and pricing snapshot included with this project. Validate recommended models against your own evaluation set before production migration. Committed-capacity savings, where shown, assume a flat 20% discount and are not a quote.", 8);
      pdf.save("Tokenwise-cost-analysis.pdf");
    } catch (error) {
      console.error("PDF export failed:", error);
      setSaveError("PDF export failed. Please try again or use your browser's Print → Save as PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const saveReport = async () => {
    if (!data || !email.trim()) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand,
          priceAlert,
          capacityConsultation,
          workload: data.workload,
          result: data.result,
        }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error || "Could not save report.");
      setSavedUrl(payload.url);
      setEmailSent(Boolean(payload.emailSent));
      localStorage.setItem(
        "tokenwise-saved-reports",
        JSON.stringify(
          [
            {
              url: payload.url,
              createdAt: new Date().toISOString(),
              annualSavings: data.result.annualSavings,
            },
            ...JSON.parse(
              localStorage.getItem("tokenwise-saved-reports") || "[]",
            ),
          ].slice(0, 20),
        ),
      );
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save report.");
    } finally {
      setSaving(false);
    }
  };
  if (!data)
    return (
      <div className="mx-auto max-w-3xl rounded-3xl  bg-card p-10 text-center">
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
    <div id="report-content" className="mx-auto max-w-6xl  ">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-tight text-subtle-foreground">
            Analysis results
          </p>
          <h1 className="mt-3 text-3xl font-semibold  sm:text-4xl">
            Your optimization overview.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Generated {new Date(data.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2" data-pdf-exclude>
          <button
            onClick={async () => {
              if (!savedUrl) {
                document.getElementById("save-report")?.scrollIntoView({ behavior: "smooth", block: "center" });
                return;
              }
              if (navigator.share) await navigator.share({ title: "My Tokenwise report", url: savedUrl });
              else await navigator.clipboard.writeText(savedUrl);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-xs font-semibold"
          >
            <Share2 size={14} />
            {savedUrl ? "Share report" : "Save to share"}
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-blue-hover)] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          >
            <Download size={14} />
            {downloadingPdf ? "Preparing PDF..." : "Download PDF"}
          </button>
        </div>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Current monthly spend", r.currentMonthlyCost, false],
          ["Optimized monthly spend", r.optimizedMonthlyCost, false],
          ["Potential monthly savings", r.monthlySavings, true],
          ["Annual savings", r.annualSavings, true],
        ].map(([t, v, profit]: any) => (
          <div key={t} className="rounded-2xl  bg-card p-5">
            <p className="text-xs text-muted-foreground">{t}</p>
            <p
              className={`mt-3 text-2xl font-semibold tracking-tight ${profit ? "text-success" : "text-foreground"}`}
            >
              {money(v)}
            </p>
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-3xl  bg-card p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Workload breakdown</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Current model versus recommended alternative
            </p>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          {rows.map((w: any, i: number) => (
            <div key={w.workloadId ?? i} className="rounded-2xl  p-4">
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
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {w.reason}
              </p>
              <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                <span>Current: {money(w.currentCost)}</span>
                <span>Reduction: {(w.savingsPercentage ?? 0).toFixed(1)}%</span>
                <span>Model downgrade: {money(w.savings?.modelDowngrade)}</span>
              </div>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-xs font-semibold">Top model options</p>

                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(w.recommendations ?? []).slice(0, 3).map((m: any) => {
                    const modelColor =
                      m.qualityTier === "frontier"
                        ? "var(--brand-purple)"
                        : m.qualityTier === "small"
                          ? "var(--brand-orange)"
                          : "var(--brand-teal)";

                    return (
                      <div
                        key={m.modelId}
                        className="rounded-xl p-3"
                        style={{
                          backgroundColor: modelColor,
                        }}
                      >
                        <p className="text-white font-semibold">
                          {m.modelName}
                        </p>

                        <p className="mt-1  text-white">
                          {m.qualityTier} · {money(m.monthlyCost)}/mo
                        </p>

                        <p className="mt-1 text-[10px] leading-4 ">
                          {m.qualityTier === "frontier"
                            ? "Higher capability; higher unit cost."
                            : m.qualityTier === "small"
                              ? "Lowest-cost tier; validate edge cases."
                              : "Balanced cost and capability; validate on your data."}
                        </p>

                        <p className="mt-1 text-[10px] ">
                          {typeof m.benchmarkScore === "number"
                            ? `${m.benchmarkName ?? "Published benchmark"}: ${m.benchmarkScore}`
                            : "No comparable score captured · heuristic tier"}

                          {m.benchmarkSource && (
                            <>
                              {" · "}
                              <a
                                href={m.benchmarkSource}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium underline-offset-2 hover:underline"
                                style={{ color: modelColor }}
                              >
                                Source ↗
                              </a>
                            </>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-6 rounded-3xl  bg-card p-5 sm:p-7">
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
      {r.monthlySavings > 1000 ? (
        <section className="mt-6 rounded-3xl   p-6">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--brand-blue)]">
            High-savings opportunity
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Your estimate exceeds $1,000/month.
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Meterline committed-capacity scenario is modeled as an additional
            20% discount after the other levers. Treat this as an indicative
            scenario, not a quote.
          </p>
          <p className="mt-3 text-xs font-medium text-[var(--brand-blue)]">
            You can request a follow-up about committed capacity when saving the
            report below.
          </p>
        </section>
      ) : r.monthlySavings >= 0 && r.monthlySavings < 50 ? (
        <section className="mt-6 rounded-3xl  bg-card p-6">
          <h2 className="text-lg font-semibold">
            Your workload already looks efficient.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Estimated savings are below $50/month. We won’t manufacture an
            opportunity; save the report if you want to check again when prices
            change.
          </p>
        </section>
      ) : r.monthlySavings < 0 ? (
        <section className="mt-6 rounded-3xl  bg-card p-6">
          <h2 className="text-lg font-semibold">
            No lower-cost option met the current assumptions.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The proposed configuration is estimated to cost more than your
            current setup. Keep the current model unless your own quality
            evaluation justifies a change.
          </p>
        </section>
      ) : null}
      <section id="save-report" className="mt-6 rounded-3xl bg-card p-5 sm:p-7">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase text-[var(--brand-blue)]">
            Save & share
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Send this report to your inbox.
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your email and company details stay private. The public link
            contains only workload and savings data.
          </p>
        </div>
        {savedUrl ? (
          <div className="mt-5 rounded-2xl bg-surface p-4">
            <p className="text-sm font-semibold">
              Your shareable report is ready.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                value={savedUrl}
                className=" min-w-0 flex-1 text-sm"
              />
              <button
                onClick={() => navigator.clipboard.writeText(savedUrl)}
                className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                Copy link
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {emailSent
                ? "A copy of this report link was sent to your email."
                : "The report is saved, but automatic delivery is not configured. You can still open an email draft with the public link."}
            </p>
            {!emailSent && (
              <a
                href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("My LLM cost optimization report")}&body=${encodeURIComponent(`Here is my Tokenwise report: ${savedUrl}`)}`}
                className="mt-3 inline-flex rounded-full bg-[var(--brand-blue)] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Open email app
              </a>
            )}
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              className="border-b p-1 text-sm"
            />
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company (optional)"
              className="border-b p-1 text-sm"
            />
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role (optional)"
              className="border-b p-1 text-sm"
            />
            <select
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className=" border-b border-border bg-white  p-1 text-sm shadow-sm"
            >
              <option value="under-1k">Under $1k / month</option>
              <option value="1k-10k">$1k–$10k / month</option>
              <option value="10k-50k">$10k–$50k / month</option>
              <option value="50k-250k">$50k–$250k / month</option>
              <option value="250k-plus">$250k+ / month</option>
            </select>
            {r.monthlySavings > 1000 && (
              <label className="flex items-start gap-2 text-xs text-muted-foreground sm:col-span-2">
                <input
                  type="checkbox"
                  checked={capacityConsultation}
                  onChange={(e) => setCapacityConsultation(e.target.checked)}
                  className="mt-0.5 accent-[var(--brand-blue)]"
                />
                <span>
                  I'm interested in a Meterline committed-capacity consultation.
                  Please follow up with me.
                </span>
              </label>
            )}
            {r.monthlySavings < 50 && (
              <label className="flex items-start gap-2 text-xs text-muted-foreground sm:col-span-2">
                <input
                  type="checkbox"
                  checked={priceAlert}
                  onChange={(e) => setPriceAlert(e.target.checked)}
                  className="mt-0.5 accent-[var(--brand-blue)]"
                />
                <span>
                  Tell me when prices drop for this model stack. This records my
                  opt-in; automated price monitoring is not yet active.
                </span>
              </label>
            )}
            <div className="sm:col-span-2">
              <button
                disabled={saving || !email.includes("@")}
                onClick={saveReport}
                className="rounded-full bg-[var(--brand-blue)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving report…" : "Save report & email me the link"}
              </button>
              {saveError && (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  {saveError}
                </p>
              )}
            </div>
          </div>
        )}
      </section>
      <div
        data-pdf-exclude
        className="mt-6 flex items-center justify-between rounded-2xl  "
      >
        
        <Link
          href="/analyze"
          className="rounded-full bg-card  px-4 py-2.5 text-xs font-semibold text-foreground"
        >
          New analysis
        </Link>
      </div>
    </div>
  );
}
