import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluateModels } from "@/lib/data/benchmarks/evaluate";


const requestSchema = z.object({
  modelIds: z.array(z.string().min(1)).min(1).max(10),
  taskTypes: z.array(z.enum([
    "chat", "classification-extraction", "summarisation",
    "code-generation", "rag-qa", "agentic",
  ])).min(1).max(6),
});

export async function POST(request: NextRequest) {
  const secret = process.env.BENCHMARK_RUNNER_SECRET;
  if (process.env.BENCHMARK_RUNNER_ENABLED !== "true" || !secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const results = await evaluateModels(parsed.data.modelIds, parsed.data.taskTypes);
    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Benchmark evaluation failed.",
    }, { status: 502 });
  }
}
