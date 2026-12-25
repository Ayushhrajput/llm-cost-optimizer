import { models } from "@/lib/data/models";
export default function Pricing() {
  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[.15em] text-subtle-foreground">
        
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        Model pricing
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Published catalog rates in USD per million tokens. Verify provider
        pricing before production use.
      </p>
      <div className="mt-7 overflow-hidden rounded-3xl border border-border bg-card">
        <div className="grid grid-cols-4 gap-3 border-b border-border px-5 py-4 text-[11px] font-semibold uppercase tracking-wide text-subtle-foreground">
          <span>Model</span>
          <span>Provider</span>
          <span>Input / 1M</span>
          <span>Output / 1M</span>
        </div>
        {models.map((m) => (
          <div
            key={m.id}
            className="grid grid-cols-4 gap-3 border-b border-border px-5 py-4 text-xs last:border-0"
          >
            <span className="font-semibold">{m.name}</span>
            <span className="capitalize text-muted-foreground">{m.provider}</span>
            <span>${m.pricing.standard.input}</span>
            <span>${m.pricing.standard.output}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-subtle-foreground">
        Current catalog contains {models.length} models across{" "}
        {new Set(models.map((m) => m.provider)).size} providers. 

      </p>
    </div>
  );
}
