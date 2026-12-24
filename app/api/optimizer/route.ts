import { NextRequest, NextResponse } from "next/server";
import { workloadSchema } from "@/lib/schemas/workloadSchema";
import { models } from "@/lib/data/models";
import { getBenchmarkResults } from "@/lib/data/benchmarks/results";
import { applyQualityTiers } from "@/lib/data/benchmarks/qualityTiers";
import { optimizeWorkload } from "@/lib/optimizer/optimizeWorkload";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const parsed = workloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const results = await getBenchmarkResults();
    const qualifiedModels = applyQualityTiers(models, results);
    const optimization = optimizeWorkload(parsed.data, qualifiedModels);
    return NextResponse.json(optimization);
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Optimization failed.",
    }, { status: 422 });
  }
}
