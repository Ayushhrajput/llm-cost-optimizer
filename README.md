# Tokenwise — LLM Cost Optimizer

Tokenwise is a free workload-cost estimator for engineers and founders. It compares the current monthly cost of multi-line LLM workloads with lower-cost model candidates and deterministic savings scenarios for model choice, prompt caching, batch processing, routing, and committed capacity.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Manual workload analysis works without an LLM key. Plain-English intake first uses the configured server-side LLM and falls back to a deterministic draft parser when AI or its rate limiter is unavailable. Always review inferred values before calculating.

## Environment variables

Copy `.env.example` to `.env.local` and add secrets locally. Never commit `.env.local`; only `.env.example` belongs in Git.

| Variable | Required for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Plain-English intake | Server-only Gemini Interactions API key. Intake uses the fixed `gemini-3.8-flash` model. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | AI intake and report abuse protection | Required to enable paid intake and distributed rate limiting. Intake is limited to 3 requests/IP/minute and 50 total requests/day. |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | Saving reports and leads | Apply `supabase/migrations/001_reports_and_leads.sql` first. Server-side secret only. |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Sending report emails | The sender domain must be verified in Resend. Without these, the report is still saved and the UI offers a `mailto:` draft. |
| `NEXT_PUBLIC_APP_URL` | Canonical report links | Set to the deployed origin, e.g. `https://your-domain.example`. |
| `BENCHMARK_RUNNER_ENABLED` / `BENCHMARK_RUNNER_SECRET` | Optional live benchmark runner | Disabled by default. Keep disabled for the MVP unless you deliberately configure and invoke it. |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `MISTRAL_API_KEY`, `DEEPSEEK_API_KEY`, `GROQ_API_KEY` | Optional live benchmark execution | Only needed for the protected benchmark endpoint. They are not needed for normal workload analysis or recommendations. |

The intake endpoint accepts at most 6,000 description characters, times out after 12 seconds, and caps model output at 1,800 tokens. Redis enforces a 3/IP/minute limit, a 50-call global daily limit, and a conservative $0.10 reservation per permitted request (maximum $5/day). Reservations are not refunded on failures, so concurrency cannot exceed the app-side budget. If Redis is missing or unavailable, AI intake fails closed and the deterministic parser/manual form remains available. Also configure a provider-side daily spending limit as an independent safeguard where the provider supports it. Manual analysis and the cost engine never call an LLM.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run format
npm run format:check
```

## Model catalog

The catalog includes OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq-hosted open-weight models. The canonical catalog lives in `lib/data/models.ts`; provider-specific typed views are exported from `lib/data/models/{openai,anthropic,gemini,mistral,deepseek,groq}.ts`. Model IDs, pricing, cache behavior, and tier evidence are maintained in the canonical catalog; sources and caveats are in `PRICING_SOURCES.md` and `MODEL_TIERS.md`. DeepSeek's current pricing table lists two model entries; the V4 Pro entry has a routing caveat and no third distinct priced SKU is verified, so the catalog does not fabricate one. Groq-hosted model availability and prices can change; confirm the provider page before relying on a recommendation.

## Decisions

1. AI only extracts draft inputs; all cost calculations and recommendations are deterministic TypeScript.
2. Inferred values are shown for review before analysis; a local parser keeps the workflow usable without AI.
3. Public reports store only workload and result data; lead contact details are stored separately.
4. PDF export is text-based with jsPDF, avoiding browser screenshot/canvas CSS compatibility failures.
5. The catalog labels broad capability tiers as proxies and asks users to validate candidates on their own eval set.

## MVP checklist

See [`MVP_AUDIT.md`](./MVP_AUDIT.md) for a feature-by-feature review against the assignment brief and the remaining submission checks.

## Deployment

Deploy the Next.js app to Vercel or another Node-compatible host. Configure the environment variables above, apply the Supabase migration, verify the Resend sender domain, and test a saved report from the deployed URL. The public report route and Open Graph image require the Supabase server credentials.
