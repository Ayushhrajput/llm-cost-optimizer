import { makeCases } from "./shared";

export const summarisationCases = makeCases(
  "summarisation",
  [
  {
    id: "summ-001",
    input: "Summarise: A service stores sessions in local memory. Requests routed to another instance appear logged out. The team plans to move sessions to Redis so all instances share session state.",
    criteria: ["local memory", "multiple instances", "Redis"],
    checks: [{ type: 'contains', value: "local memory" }, { type: 'contains', value: "Redis" }],
  },
  {
    id: "summ-002",
    input: "Summarise: The release adds cursor pagination, category filtering, and a compound index. The index improves filtered newest-first queries. Offset pagination was removed.",
    criteria: ["cursor pagination", "compound index", "offset"],
    checks: [{ type: 'contains', value: "cursor" }, { type: 'contains', value: "compound index" }],
  },
  {
    id: "summ-003",
    input: "Summarise: A queue consumer failed repeatedly because a downstream API timed out. Retries caused duplicate processing. The fix adds idempotency keys and exponential backoff.",
    criteria: ["timeout", "duplicate", "idempotency"],
    checks: [{ type: 'contains', value: "timeout" }, { type: 'contains', value: "idempot" }],
  },
  {
    id: "summ-004",
    input: "Summarise: The experiment compared three models on the same 40 prompts. Scores were computed with identical checks. One model had lower latency but a lower pass rate.",
    criteria: ["same prompts", "pass rate", "latency"],
    checks: [{ type: 'contains', value: "same" }, { type: 'contains', value: "latency" }],
  },
  {
    id: "summ-005",
    input: "Summarise: The database migration adds a nullable column, backfills data in batches, then adds a constraint after validation.",
    criteria: ["nullable", "backfill", "constraint"],
    checks: [{ type: 'contains', value: "backfill" }, { type: 'contains', value: "constraint" }],
  },
  {
    id: "summ-006",
    input: "Summarise: A CDN served stale content after deployment because cache keys did not include the locale. Adding locale to the key fixed the issue.",
    criteria: ["stale", "locale", "cache key"],
    checks: [{ type: 'contains', value: "locale" }, { type: 'contains', value: "cache" }],
  },
  {
    id: "summ-007",
    input: "Summarise: The API rate limiter uses a sliding window. Requests over the limit receive HTTP 429 and a Retry-After header.",
    criteria: ["sliding window", "429", "Retry-After"],
    checks: [{ type: 'contains', value: "sliding" }, { type: 'contains', value: "429" }],
  },
  {
    id: "summ-008",
    input: "Summarise: A worker processes uploaded images asynchronously. The API returns a job ID immediately and clients poll for completion.",
    criteria: ["asynchronously", "job ID", "poll"],
    checks: [{ type: 'contains', value: "job ID" }, { type: 'contains', value: "poll" }],
  },
  {
    id: "summ-009",
    input: "Summarise: The team reduced bundle size by removing unused dependencies, splitting routes, and lazy-loading the chart library.",
    criteria: ["bundle size", "code splitting", "lazy"],
    checks: [{ type: 'contains', value: "bundle" }, { type: 'contains', value: "lazy" }],
  },
  {
    id: "summ-010",
    input: "Summarise: A circuit breaker stops calls to an unhealthy service, waits, then allows a limited number of test requests.",
    criteria: ["unhealthy", "wait", "test requests"],
    checks: [{ type: 'contains', value: "unhealthy" }, { type: 'contains', value: "test" }],
  }
  ],
);
