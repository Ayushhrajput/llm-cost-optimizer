# Tokenwise — LLM Cost Optimizer

Tokenwise helps engineering teams estimate LLM API spend and compare lower-cost model options using a transparent, deterministic calculator. It supports multiple workload lines, a manual-first form, optional plain-English extraction, and shareable saved reports. The 2026-12-26 snapshot includes 18 model entries across six providers; DeepSeek exposes only two distinct current SKUs in the official pricing source, so the three-SKU-per-provider requirement remains a documented gap rather than a fabricated model.

## Quick start
1. `npm install`
2. Copy `.env.example` to `.env.local` and configure optional services.
3. `npm run dev`

## Environment
- `OPENAI_API_KEY` — optional, server-only plain-English extraction.\n- `BENCHMARK_RUNNER_ENABLED` / `BENCHMARK_RUNNER_SECRET` — live benchmark runner stays disabled by default; normal analysis uses published benchmark evidence and does not call provider APIs.
- `SUPABASE_URL`, `SUPABASE_SECRET_KEY` — report and lead storage.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — transactional report email.
- `NEXT_PUBLIC_APP_URL` — canonical deployed URL.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — required for plain-English intake; daily global cap of 50 requests and 3 requests/IP/minute. If Redis is unavailable, intake fails closed and manual analysis remains available.

Apply `supabase/migrations/001_reports_and_leads.sql` before enabling saved reports. Manual analysis works without any API key. Never expose server keys through `NEXT_PUBLIC_` variables.

## Commands
- `npm run dev`
- `npm run typecheck`
- `npm test`
- `npm run build`

## Decisions
1. AI is used only for intake extraction; math remains deterministic and testable.
2. Benchmark tiers are labeled as broad proxies where task-specific public evidence is missing.
3. Peak DeepSeek pricing is used to avoid assuming off-peak savings.
4. Public report records omit contact fields; private lead records are stored separately.
5. Local draft persistence is used before a report is saved, avoiding a login wall.

## Deployment
Deploy on Vercel or another Next.js host. Apply the SQL migration and configure the environment variables above. A deployed URL, screenshots, and demo video should be added after deployment.

## Screenshots and demo
TODO: Add 3 real screenshots and a demo video URL from the deployed app. Do not fabricate these assets.
