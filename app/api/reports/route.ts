import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { Redis } from "@upstash/redis";
import { getSupabaseAdmin } from "@/lib/supabase/supabase";
const schema=z.object({email:z.string().email().max(254),company:z.string().max(120).optional(),role:z.string().max(100).optional(),spendBand:z.enum(["under-1k","1k-10k","10k-50k","50k-250k","250k-plus"]).optional(),priceAlert:z.boolean().optional(),capacityConsultation:z.boolean().optional(),workload:z.object({lines:z.array(z.record(z.string(),z.unknown())).min(1).max(100)}),result:z.record(z.string(),z.unknown())});
export async function POST(req:Request){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";
 if(Number(req.headers.get("content-length")??0)>100_000)return NextResponse.json({error:"Report payload is too large."},{status:413});
 try {
  if(!process.env.UPSTASH_REDIS_REST_URL||!process.env.UPSTASH_REDIS_REST_TOKEN)throw new Error("Report saving requires the distributed rate limiter to be configured.");
  const redis=Redis.fromEnv();const key=`report-save:${ip}:${new Date().toISOString().slice(0,13)}`;
  const count=await redis.incr(key);if(count===1)await redis.expire(key,3700);
  if(count>5)return NextResponse.json({error:"Too many report saves. Try again later."},{status:429});
 } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Rate limiter unavailable."},{status:503}); }
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Please provide a valid email and report."},{status:400});
 try{
  const {email,company,role,spendBand,priceAlert,capacityConsultation,workload,result}=parsed.data;const db=getSupabaseAdmin();
  const {data:report,error:re}=await db.from("optimizer_reports").insert({report:{workload,result}}).select("id,public_id").single();
  if(re||!report)throw new Error(re?.message??"Could not save report.");
  const {error:le}=await db.from("optimizer_leads").insert({report_id:report.id,email,company:company||null,role:role||null,spend_band:spendBand||null,price_alert_opt_in:!!priceAlert,capacity_consultation_opt_in:!!capacityConsultation});
  if(le){await db.from("optimizer_reports").delete().eq("id",report.id);throw new Error(le.message);}
  const baseUrl=(process.env.NEXT_PUBLIC_APP_URL??new URL(req.url).origin).replace(/\/+$/, "");const url=`${baseUrl}/report/${report.public_id}`;let emailSent=false;
  if(process.env.RESEND_API_KEY&&process.env.RESEND_FROM_EMAIL){
    const resend=new Resend(process.env.RESEND_API_KEY);
    try {
      const sent=await resend.emails.send({
        from:process.env.RESEND_FROM_EMAIL,
        to:email,
        subject:"Your LLM cost optimization report",
        html:`<div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#1d1d1f;line-height:1.6"><h1 style="font-size:22px">Your report is ready</h1><p>Your LLM cost optimization report has been saved. Use the link below to view or share the public version.</p><p><a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:999px;background:#0071e3;color:#fff;text-decoration:none">View report</a></p><p style="font-size:12px;color:#6e6e73">Your email and company details are not included in the public report.</p></div>`,
      });
      emailSent=!sent.error;
    } catch {
      emailSent=false;
    }
  }
  return NextResponse.json({success:true,url,emailSent});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Could not save report."},{status:503});}
}
