"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  LoaderCircle,
  Info,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle
} from "lucide-react";
import { models } from "@/lib/data/models";
import type { TaskType } from "@/types/model";
import type {
  Workload,
  WorkloadLine,
  QualityRequirement,
} from "@/types/usage";

const taskOptions: [TaskType, string][] = [
  ["chat", "Chat"],
  ["classification-extraction", "Classification / extraction"],
  ["summarisation", "Summarisation"],
  ["code-generation", "Code generation"],
  ["rag-qa", "RAG / Q&A"],
  ["agentic", "Agentic / multi-step"],
];

const qualityOptions: [QualityRequirement, string][] = [
  ["must-stay-frontier", "Must stay frontier"],
  ["good-enough", "Good enough is fine"],
  ["cheapest-that-works", "Cheapest that works"],
];

const blank = (id: string, provider?: string): WorkloadLine => {
  const model =
    models.find((item) => item.provider === provider) ?? models[0];

  return {
    id,
    modelId: model?.id ?? "",
    provider: model?.provider ?? "openai",
    requestsPerMonth: 40000,
    inputTokens: 1500,
    outputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixShare: 0.3,
    batchEligibleShare: 0.2,
    cacheDuration: model?.provider === "anthropic" ? "5m" : "30m",
  };
};

const field =
  "w-full  bg-transparent px-1 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground ";
const label = "text-xs font-medium text-muted-foreground";

const providerPalettes = [
  {
    card: "bg-[var(--brand-red)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-red)]",
    selected: "bg-[var(--brand-red)] border-border ring-2 ring-ring/10",
  },
  {
    card: "bg-[var(--brand-orange)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-orange)]",
    selected: "border-border ring-2 ring-ring/10",
  },
  {
    card: "bg-[var(--brand-teal)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-teal)]",
    selected: "border-border ring-2 ring-ring/10",
  },
  {
    card: "bg-[var(--brand-purple)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-purple)]",
    selected: "border-border ring-2 ring-ring/10",
  },
  {
    card: "bg-[var(--brand-cyan)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-cyan)]",
    selected: "border-border ring-2 ring-ring/10",
  },
  {
    card: "bg-[var(--brand-yellow)]",
    icon: "bg-surface",
    accent: "text-[var(--brand-yellow)]",
    selected: "border-border ring-2 ring-ring/10",
  },
];

export default function Analyzer() {
  const router = useRouter();
  const providerScrollRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"manual" | "plain">("manual");
  const [selectedProvider, setSelectedProvider] = useState<string | null>(models[0]?.provider ?? "openai");
  const [lines, setLines] = useState<WorkloadLine[]>([blank("workload-1")]);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inferred, setInferred] = useState<string[]>([]);

  const providers = useMemo(
    () => Array.from(new Set(models.map((model) => model.provider))),
    [],
  );
  const providerLabels: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
    gemini: "Google Gemini",
    mistral: "Mistral",
    deepseek: "DeepSeek",
    groq: "GroqCloud",
  };
  const isInferred = (fieldName: string) => inferred.includes(fieldName);
  const inferredBadge = (fieldName: string) =>
    isInferred(fieldName) ? (
      <span className="ml-2 rounded-full bg-warning px-2 py-0.5 text-[10px] font-medium text-warning-foreground">Inferred</span>
    ) : null;



  useEffect(() => {
    try {
      const saved = localStorage.getItem("tokenwise-workload");
      if (saved) {
        const workload = JSON.parse(saved) as Workload;
        if (workload.lines?.length) {
          setLines(workload.lines);
          setSelectedProvider(workload.lines[0].provider);
        }
      }
    } catch {
      // Ignore malformed local drafts and keep the editable default workload.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("tokenwise-workload", JSON.stringify({ lines }));
  }, [lines]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((previous) =>
      previous.map((line) =>
        line.id === id ? { ...line, ...patch } : line,
      ),
    );

  const chooseProvider = (provider: string) => {
    const firstModel = models.find((model) => model.provider === provider);
    if (!firstModel) {
      setError(`No models are currently available for ${provider}.`);
      return;
    }

    setSelectedProvider(provider);
    setError("");
    setLines((previous) =>
      previous.map((line) => {
        const currentModel = models.find(
          (model) => model.id === line.modelId,
        );
        const nextModel =
          currentModel?.provider === provider ? currentModel : firstModel;

        return {
          ...line,
          provider,
          modelId: nextModel.id,
          cacheDuration: provider === "anthropic" ? "5m" : "30m",
        };
      }),
    );
  };

  const parse = async () => {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/ai/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not parse this workload.");
      }

      setLines(data.data.lines);
      setSelectedProvider(null);
        setInferred(data.inferredFields ?? []);
      setMode("manual");
      setNotice(
        data.source === "fallback"
          ? (data.message || "A basic draft was created. Review inferred values before analysis.")
          : "Draft created with AI. Review extracted values and edit anything that needs correcting before analysis.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "AI intake failed. Please try again.",
      );
      
    } finally {
      setBusy(false);
    }
  };

  const analyze = async () => {
    setBusy(true);
    setError("");

    try {
      const workload: Workload = { lines };
      const response = await fetch("/api/optimizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Optimization could not be completed. Check benchmark coverage and workload values.",
        );
      }

      localStorage.setItem(
        "tokenwise-results",
        JSON.stringify({
          workload,
          result: data,
          createdAt: new Date().toISOString(),
        }),
      );
      router.push("/results");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Optimization failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  const scrollProviders = (direction: "left" | "right") => {
    providerScrollRef.current?.scrollBy({
      left: direction === "left" ? -280 : 280,
      behavior: "smooth",
    });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="mt-3 text-3xl font-semibold tracking-[-.05em] text-foreground sm:text-4xl">
          AI costs, made clear.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Describe your workloads manually or in plain English. We’ll structure
          the inputs first, then calculate deterministic cost recommendations.
        </p>
      </div>

      <div className="mb-5 inline-flex rounded-full bg-card p-1">
        <button
          type="button"
          onClick={() => { setError(""); setMode("manual"); }}
          className={`min-w-max rounded-full px-4 py-2 text-xs font-semibold transition ${
            mode === "manual"
              ? "bg-secondary text-[var(--brand-blue)] "
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Manual workload
        </button>
        <button
          type="button"
          onClick={() => { setError(""); setMode("plain"); }}
          className={`min-w-max rounded-full px-4 py-2 text-xs font-semibold transition ${
            mode === "plain"
              ? "bg-secondary text-[var(--brand-blue)] "
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Plain English
        </button>
      </div>

      {mode === "plain" ? (
        <section className="rounded-3xl bg-card p-5 sm:p-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            Describe your workload
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Include models, monthly request volume, prompt and response sizes,
            task types, and repeated context where known.
          </p>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={6000}
            rows={7}
            placeholder="We run a support assistant on GPT-4-class models, around 40,000 chats per month. Prompts average 1,500 tokens and responses 300 tokens. About 30% of the prompt is a repeated system prefix"
            className="mt-5 w-full resize-y rounded-2xl bg-secondary px-4 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-muted-foreground  "
          />
          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-2xl bg-[#ff3b30]/[0.08] px-4 py-3.5 text-sm text-[#d70015] dark:bg-[#ff453a]/[0.12] dark:text-[#ff6961]"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] text-subtle-foreground">
              {description.length}/6000 characters · AI-assisted extraction only
            </span>
            <button
              type="button"
              disabled={!description.trim() || busy}
              onClick={parse}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? <LoaderCircle className="animate-spin" size={15} /> : null}
              Extract workload
              {!busy ? <ChevronRight size={17} /> : null}
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl bg-[#ff3b30]/[0.08] px-4 py-3.5 text-sm text-[#d70015] dark:bg-[#ff453a]/[0.12] dark:text-[#ff6961]"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl bg-[#ff9f0a]/[0.10] px-4 py-3.5 text-sm text-[#9a6700] dark:bg-[#ff9f0a]/[0.12] dark:text-[#ffca70]"
            >
              <Info className="mt-0.5 size-4 shrink-0" />
              <p className="leading-relaxed">{notice}</p>
            </div>
          )}
          <section className=" ">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-subtle-foreground">Choose provider</p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">Where does your workload run?</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Select a provider to filter the model list below.</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" onClick={() => scrollProviders("left")} aria-label="Previous providers" className="flex size-9 items-center justify-center rounded-full bg-card transition hover:bg-surface-hover active:scale-95"><ChevronLeft size={17} /></button>
              <button type="button" onClick={() => scrollProviders("right")} aria-label="Next providers" className="flex size-9 items-center justify-center rounded-full bg-card transition hover:bg-surface-hover active:scale-95"><ChevronRight size={17} /></button>
            </div>
          </div>
          <div ref={providerScrollRef} className="mt-5 py-4 px-2 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ">
            {providers.map((provider, index) => {
              const palette = providerPalettes[index % providerPalettes.length];
              const count = models.filter((model) => model.provider === provider).length;
              const active = selectedProvider === provider;
              return (
                <button key={provider} type="button" aria-pressed={active} onClick={() => chooseProvider(provider)} className={`group  min-w-[190px] flex-1 snap-start rounded-2xl  p-4  text-left transition duration-200      ${palette.card} `}>
                  <div className="mb-8">
                    <h3 className="mt-5  font-semibold text-[26px] capitalize text-white">{providerLabels[provider] ?? provider}</h3>
                    <p className="mt-1 text-[16px] text-primary-foreground">{count} {count === 1 ? "model" : "models"}</p>

                  </div>
                  <div className="flex items-center justify-end ">
                  {active && <span className={` inline-block text-[10px]  font-semibold flex-1`}>Selected</span>}
                    
                    <span className={`flex size-6 items-center justify-center rounded-full transition ${active ? "bg-card/80" : "bg-card/60 group-hover:bg-card/80"}`}>
                      {active ? <Check size={14} className={palette.accent} /> : <ChevronRight size={17} />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[10px] text-subtle-foreground">Swipe or use the arrows to browse OpenAI, Gemini, Anthropic and other providers.</p>
        </section>


          {lines.map((line, index) => {
            const lineModels = selectedProvider
              ? models.filter((model) => model.provider === selectedProvider)
              : models;

            return (
              <section
                key={line.id}
                className="rounded-3xl bg-card p-5 sm:p-7"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-subtle-foreground">
                      Workload {index + 1}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                      Usage profile
                    </h2>
                  </div>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setLines((previous) =>
                          previous.filter((item) => item.id !== line.id),
                        )
                      }
                      className="rounded-full p-2 text-subtle-foreground transition hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Remove workload"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="">
                  <div className="grid border-b border-border">
                    <div className="border-b flex flex-row items-center justify-between gap-4">
                      <label
                        htmlFor={`model-${line.id}`}
                        className={`${label} w-40 shrink-0 sm:w-48`}
                      >
                        Current model {inferredBadge("modelId")}
                      </label>
                      <select
                        id={`model-${line.id}`}
                        className={`${field}  mt-0 min-w-0 max-w-[340px] cursor-pointer text-right`}
                        value={line.modelId}
                        onChange={(event) => {
                          const model = lineModels.find(
                            (item) => item.id === event.target.value,
                          );
                          if (!model) return;
                          update(line.id, {
                            modelId: model.id,
                            provider: model.provider,
                            cacheDuration:
                              model.provider === "anthropic" ? "5m" : "30m",
                          });
                        }}
                      >
                        {lineModels.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.name}
                            {selectedProvider ? "" : ` · ${model.provider}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="border-b  flex items-center justify-between gap-4">
                      <label
                        htmlFor={`task-${line.id}`}
                        className={`${label} w-40 shrink-0 sm:w-48`}
                      >
                        Task type {inferredBadge("taskType")}
                      </label>
                      <select
                        id={`task-${line.id}`}
                        className={`${field}  mt-0 min-w-0 max-w-[340px] cursor-pointer text-right`}
                        value={line.taskType}
                        onChange={(event) =>
                          update(line.id, {
                            taskType: event.target.value as TaskType,
                          })
                        }
                      >
                        {taskOptions.map(([value, title]) => (
                          <option key={value} value={value}>
                            {title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className=" flex items-center justify-between gap-4">
                      <label
                        htmlFor={`quality-${line.id}`}
                        className={`${label} w-40 shrink-0 sm:w-48`}
                      >
                        Quality requirement {inferredBadge("qualityRequirement")}
                      </label>
                      <select
                        id={`quality-${line.id}`}
                        className={`${field}  mt-0 min-w-0 max-w-[340px] cursor-pointer text-right`}
                        value={line.qualityRequirement}
                        onChange={(event) =>
                          update(line.id, {
                            qualityRequirement: event.target
                              .value as QualityRequirement,
                          })
                        }
                      >
                        {qualityOptions.map(([value, title]) => (
                          <option key={value} value={value}>
                            {title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="">
                    {(
                      [
                        [
                          "Requests per month",
                          "requestsPerMonth",
                          line.requestsPerMonth,
                        ],
                        ["Input tokens / request", "inputTokens", line.inputTokens],
                        [
                          "Output tokens / request",
                          "outputTokens",
                          line.outputTokens,
                        ],
                      ] as const
                    ).map(([title, key, value]) => (
                      <div
                        key={key}
                        className="flex flex-row items-center justify-between gap-4 border-b border-border last:border-0"
                      >
                        <label
                          htmlFor={`${key}-${line.id}`}
                          className={`${label} w-40 shrink-0 sm:w-48`}
                        >
                          {title} {inferredBadge(key)}
                        </label>
                        <input
                          id={`${key}-${line.id}`}
                          className={`${field} mt-0 min-w-0 max-w-[340px] text-right`}
                          type="number"
                          min={key === "requestsPerMonth" ? 1 : 0}
                          value={value}
                          onChange={(event) =>
                            update(line.id, {
                              [key]: Math.max(
                                key === "requestsPerMonth" ? 1 : 0,
                                Number(event.target.value),
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
                    <label className={label}>
                      <span className="flex items-center justify-between gap-3">
                        Repeated prefix share {inferredBadge("repeatedPrefixShare")}
                        <span className="font-semibold tabular-nums text-foreground">
                          {Math.round(line.repeatedPrefixShare * 100)}%
                        </span>
                      </span>
                      <input
  className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-[var(--brand-blue)] [&::-webkit-slider-thumb]:h-2.5
[&::-webkit-slider-thumb]:w-5
[&::-webkit-slider-thumb]:p-1 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-card [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:ring-2 [&::-moz-range-thumb]:ring-[var(--brand-blue)]"
  type="range"
  min="0"
  max="100"
  value={line.repeatedPrefixShare * 100}
  onChange={(event) =>
    update(line.id, {
      repeatedPrefixShare: Number(event.target.value) / 100,
    })
  }
/>
                      <span className="mt-1 block text-[11px] font-normal text-subtle-foreground">
                        Share of input tokens repeated across requests.
                      </span>
                    </label>

                    <label className={label}>
                      <span className="flex items-center justify-between gap-3">
                        Batch-eligible requests {inferredBadge("batchEligibleShare")}
                        <span className="font-semibold tabular-nums text-foreground">
                          {Math.round(line.batchEligibleShare * 100)}%
                        </span>
                      </span>
                      <input
                        className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-[var(--brand-blue)] [&::-webkit-slider-thumb]:h-2.5
[&::-webkit-slider-thumb]:w-5
[&::-webkit-slider-thumb]:p-1 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-card [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:ring-2 [&::-moz-range-thumb]:ring-[var(--brand-blue)]"
                        type="range"
                        min="0"
                        max="100"
                        value={line.batchEligibleShare * 100}
                        onChange={(event) =>
                          update(line.id, {
                            batchEligibleShare:
                              Number(event.target.value) / 100,
                          })
                        }
                      />
                      <span className="mt-1 block text-[11px] font-normal text-subtle-foreground">
                        Requests that can tolerate asynchronous processing.
                      </span>
                    </label>
                  </div>
                </div>

                {inferred.length > 0 && index === 0 && (
                  <p className="mt-5 flex items-start gap-2 rounded-xl bg-warning px-3.5 py-3 text-xs leading-5 text-warning-foreground">
                    <Info className="mt-0.5 shrink-0" size={14} />
                    Inferred fields are marked for review:{" "}
                    {inferred.join(", ")}
                  </p>
                )}
              </section>
            );
          })}

          <button
            type="button"
            onClick={() =>
              setLines((previous) => [
                ...previous,
                blank(`workload-${Date.now()}`, selectedProvider ?? undefined),
              ])
            }
            className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-xs font-semibold text-foreground transition hover:bg-surface-hover active:scale-[.98]"
          >
            <Plus size={15} />
            Add another workload
          </button>
        </div>
      )}

      {mode === "manual" && (
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-subtle-foreground">
            Your draft is saved in this browser automatically.
          </p>
          <button
            type="button"
            disabled={busy || !lines.length}
            onClick={analyze}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-blue)] px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-[var(--brand-blue-hover)] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <LoaderCircle className="animate-spin" size={16} /> : null}
            Analyze workload
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
