
import { ImageResponse } from "next/og";
import { getSupabaseAdmin } from "@/lib/supabase/supabase";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let savings = 0;

  try {
    const { data } = await getSupabaseAdmin()
      .from("optimizer_reports")
      .select("report")
      .eq("public_id", id)
      .maybeSingle();

    savings = Number(data?.report?.result?.annualSavings) || 0;
  } catch {
    // Keep the default savings value if report lookup fails.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#f5f5f7",
          padding: 80,
          color: "#1d1d1f",
        }}
      >
        <div style={{ fontSize: 32, color: "#0071e3", fontWeight: 700 }}>
          METERLINE
        </div>

        <div style={{ fontSize: 54, fontWeight: 700, marginTop: 35 }}>
          Potential annual AI savings
        </div>

        <div style={{ fontSize: 100, fontWeight: 700, marginTop: 20 }}>
          ${savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
        </div>

        <div style={{ fontSize: 26, color: "#6e6e73", marginTop: 25 }}>
          LLM Cost Optimizer · Public report
        </div>
      </div>
    ),
    size
  );
}
