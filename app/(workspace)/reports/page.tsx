import Link from "next/link";
import { FileText } from "lucide-react";
export default function ReportsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[.15em] text-subtle-foreground">
        Reports
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        Your reports
      </h1>
      <div className="mt-8 rounded-3xl border border-border bg-card p-10 text-center">
        <FileText className="mx-auto text-subtle-foreground" size={28} />
        <h2 className="mt-4 text-lg font-semibold">No saved reports yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Run an analysis to create a report. Saving and email sharing will be
          enabled with report storage.
        </p>
        <Link
          href="/analyze"
          className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground"
        >
          Analyze a workload
        </Link>
      </div>
    </div>
  );
}
