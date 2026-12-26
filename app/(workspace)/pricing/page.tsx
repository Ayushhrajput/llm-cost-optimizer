import { models } from "@/lib/data/models";
const sources: Record<string, string> = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://claude.com/pricing",
  gemini: "https://cloud.google.com/model-garden/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  groq: "https://console.groq.com/docs/models",
};
export default function Pricing() {
  const providers = [...new Set(models.map((m) => m.provider))];
  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-tight text-[var(--brand-blue)]">
        Catalog · USD
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Model pricing
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Published list-price snapshot, checked December 26, 2026. Estimates use
        USD per million tokens; rates and model availability can change.
      </p>
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {[
          ["Providers", providers.length],
          ["Models", models.length],
          ["Currency", "USD"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl  bg-card p-5">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-2 text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 space-y-6 ">
        {providers.map((provider) => (
          <section
            key={provider}
            className="overflow-hidden rounded-3xl  bg-card px-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-3  px-5 py-4">
              <h2 className="text-lg font-semibold capitalize">{provider}</h2>
              <a
                className="text-xs font-semibold text-[var(--brand-blue)]"
                href={sources[provider]}
                target="_blank"
                rel="noreferrer"
              >
                Official pricing ↗
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className=" text-[11px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Model</th>
                    <th className="px-5 py-3">Input / 1M</th>
                    <th className="px-5 py-3">Output / 1M</th>
                    <th className="px-5 py-3">Cached input</th>
                    <th className="px-5 py-3">
                      Batch / deferred input / output
                    </th>
                    <th className="px-5 py-3">Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {models
                    .filter((m) => m.provider === provider)
                    .map((m) => (
                      <tr key={m.id} className=" border-t border-border">
                        <td className=" w-max px-5 py-4 font-medium">{m.name}</td>
                        <td className="px-5 py-4 tabular-nums">
                          ${m.pricing.standard.input}
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          ${m.pricing.standard.output}
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          {m.pricing.caching.mode !== "none"
                            ? `$${m.pricing.caching.cachedInput}`
                            : "—"}
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          {m.pricing.batch
                            ? `$${m.pricing.batch.input} / $${m.pricing.batch.output}`
                            : "—"}
                        </td>
                        <td className="px-5 py-4 capitalize">
                          {m.qualityTiers[0]?.tier ?? "Unrated"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
      
    </div>
  );
}
