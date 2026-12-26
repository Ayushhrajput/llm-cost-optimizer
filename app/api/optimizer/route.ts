import { NextRequest, NextResponse } from "next/server";
import { workloadSchema } from "@/lib/schemas/workloadSchema";
import { models } from "@/lib/data/models";
import { optimizeWorkload } from "@/lib/optimizer/optimizeWorkload";

export async function POST(request: NextRequest) {
  const parsed = workloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  try {
    const optimization = optimizeWorkload(parsed.data, models);
    return NextResponse.json(optimization);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Optimization failed." }, { status: 422 });
  }
}
