import { NextResponse } from "next/server";
import OpenAI from "openai";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { workloadSchema } from "@/lib/schemas/workloadSchema";
import { intakeOutputSchema } from "@/lib/schemas/intakeSchema";
import { models } from "@/lib/data/models";
import { WORKLOAD_INTAKE_PROMPT, WORKLOAD_INTAKE_USER_PROMPT } from "@/lib/ai/prompts/workload";

const bodySchema = z.object({ description: z.string().trim().min(20).max(6000) });
const outputSchema=intakeOutputSchema;

async function enforceBudget(ip:string) {
  if(!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error("Plain-English intake is paused until distributed rate limiting is configured. Manual analysis is still available.");
  }
  const redis=Redis.fromEnv();
  const minute=Math.floor(Date.now()/60_000);
  const ipKey=`intake:ip:${ip}:${minute}`;
  const ipCount=await redis.incr(ipKey);
  if(ipCount===1) await redis.expire(ipKey,70);
  if(ipCount>3) return false;
  const day=new Date().toISOString().slice(0,10);
  const dailyKey=`intake:global:${day}`;
  const dailyCount=await redis.incr(dailyKey);
  if(dailyCount===1) await redis.expire(dailyKey,90_000);
  // 50 calls/day × max 6k chars and 1,800 output tokens keeps the
  // low-cost nano extraction budget far below the $5/day ceiling.
  return dailyCount<=50;
}

export async function POST(request:Request) {
  if(Number(request.headers.get("content-length")??0)>25_000) return NextResponse.json({error:"Request body is too large."},{status:413});
  if(!process.env.OPENAI_API_KEY) return NextResponse.json({error:"Plain-English intake is currently off. Continue with the manual form; no API key is required for analysis."},{status:503});
  const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  try { if(!(await enforceBudget(ip))) return NextResponse.json({error:"Intake usage limit reached. Try again tomorrow or use the manual form."},{status:429}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Intake budget check unavailable. Use the manual form."},{status:503}); }
  const raw=await request.json().catch(()=>null);
  const parsed=bodySchema.safeParse(raw);
  if(!parsed.success) return NextResponse.json({error:"Description must be between 20 and 6,000 characters."},{status:400});
  try {
    const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:12_000,maxRetries:0});
    const response=await client.chat.completions.create({
      model:"gpt-5-nano",
      max_completion_tokens:1800,
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:WORKLOAD_INTAKE_PROMPT.replace("{{catalog}}",models.map(m=>`${m.provider}:${m.id} (${m.name})`).join("; "))},
        {role:"user",content:WORKLOAD_INTAKE_USER_PROMPT(parsed.data.description)}
      ]
    });
    const content=response.choices[0]?.message?.content;
    if(!content) throw new Error("Empty extraction response.");
    const decoded=outputSchema.safeParse(JSON.parse(content));
    if(!decoded.success) throw new Error("The extraction result did not match the expected schema.");
    const lines=decoded.data.lines.map((line,i)=>{
      const matched=models.find(m=>m.id===line.modelId);
      const provider=matched?.provider ?? (models.some(m=>m.provider===line.provider)?line.provider!:"openai");
      const fallback=models.find(m=>m.provider===provider) ?? models[0];
      return {
        id:`workload-${Date.now()}-${i}`,
        modelId:matched?.id ?? fallback.id,
        provider:matched?.provider ?? fallback.provider,
        requestsPerMonth:line.requestsPerMonth,inputTokens:line.inputTokens,outputTokens:line.outputTokens,
        taskType:line.taskType,qualityRequirement:line.qualityRequirement,
        repeatedPrefixShare:line.repeatedPrefixShare,batchEligibleShare:line.batchEligibleShare,
        cacheDuration:(matched?.provider ?? fallback.provider)==="anthropic"?"5m":"30m"
      };
    });
    const valid=workloadSchema.safeParse({lines});
    if(!valid.success) throw new Error("The extracted draft failed workload validation.");
    const inferredFields=[...new Set(decoded.data.lines.flatMap(l=>[
      ...l.inferredFields,
      ...(!models.some(m=>m.id===l.modelId)?["modelId"]:[]),
      ...(!models.some(m=>m.provider===l.provider)?["provider"]:[])
    ]))];
    return NextResponse.json({success:true,data:valid.data,inferredFields});
  } catch(error) {
    return NextResponse.json({error:error instanceof Error?error.message:"Could not extract workload. Use the manual form."},{status:422});
  }
}
