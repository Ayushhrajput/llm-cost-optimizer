# Tokenwise benchmark pipeline

## Benchmark design
- The six task datasets are in `datasets/`.
- Every case uses deterministic, case-insensitive text/regex checks.
- A case score is the percentage of checks passed; a task score is the arithmetic mean of case scores.
- Dataset version: `tokenwise-2026-12-v1`.
- Each task currently has 10 cases. `MINIMUM_SAMPLE_SIZE` is therefore 10.
- These are an initial in-house smoke benchmark, not a statistically robust or independently validated leaderboard. Do not compare scores from different versions.

## Run real evaluations
1. Apply `supabase/migrations/202612240001_create_benchmark_results.sql`.
2. For optional live benchmark execution, configure the relevant server-only provider key (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `MISTRAL_API_KEY`, `DEEPSEEK_API_KEY`, and/or `GROQ_API_KEY`), plus `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `BENCHMARK_RUNNER_SECRET`. This runner is disabled by default and is not used by the deterministic cost engine. Provider adapters are available for all six catalog providers.
3. Send `POST /api/benchmarks/run` with `Authorization: Bearer <BENCHMARK_RUNNER_SECRET>` and JSON:
   `{ "modelIds": ["<catalog-model-id>"], "taskTypes": ["chat"] }`
4. Only successful provider generations are scored and persisted. Failed requests fail the run; they do not create placeholder scores.

The catalog model IDs must be valid model IDs for the corresponding provider. Existing catalog IDs/prices should be independently verified against provider documentation before using them; this benchmark implementation does not validate the catalog's commercial accuracy.

## Quality tiers
The optimizer reads persisted rows and derives tiers only from the configured benchmark version, valid 0–100 scores, valid timestamps, and at least 10 samples. The current thresholds (55/70/85) are product heuristics, not industry-standard grades.

## Scoring limitation
The initial rubric is deterministic keyword/regex checking. It is reproducible, but it is not semantic evaluation: a model can mention required terms without fully solving a task. Improve cases with executable assertions (especially code generation) and expert-reviewed rubrics before treating tiers as placement-grade quality evidence.
