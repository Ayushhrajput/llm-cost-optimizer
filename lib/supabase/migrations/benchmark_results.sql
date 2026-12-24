create table if not exists public.benchmark_results (
  id uuid primary key default gen_random_uuid(),

  model_id text not null,
  provider text not null
    check (provider in ('openai', 'anthropic', 'gemini')),

  task_type text not null
    check (
      task_type in (
        'chat',
        'classification-extraction',
        'summarisation',
        'code-generation',
        'rag-qa',
        'agentic'
      )
    ),

  benchmark_version text not null,
  score numeric(5, 2) not null
    check (score >= 0 and score <= 100),

  sample_size integer not null
    check (sample_size > 0),

  pass_rate numeric(5, 4) not null
    check (pass_rate >= 0 and pass_rate <= 1),

  average_latency_ms integer not null
    check (average_latency_ms >= 0),

  evaluated_at timestamptz not null,
  source text not null,

  created_at timestamptz not null default now(),

  constraint benchmark_results_model_task_version_key
    unique (model_id, task_type, benchmark_version)
);


create index if not exists benchmark_results_model_task_evaluated_at_idx
  on public.benchmark_results (model_id, task_type, evaluated_at desc);

alter table public.benchmark_results enable row level security;