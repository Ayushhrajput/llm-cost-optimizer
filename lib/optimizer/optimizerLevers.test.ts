import {describe,it,expect} from "vitest";
import {optimizeWorkload} from "./optimizeWorkload";
import type {Model,TaskType,QualityTier} from "@/types/model";
const make=(id:string,tier:QualityTier,input:number,output:number):Model=>({
 id,name:id,provider:"openai",contextWindow:100000,maxOutputTokens:4000,
 capabilities:{textInput:true,imageInput:false,audioInput:false,videoInput:false,textOutput:true,reasoning:true,functionCalling:true,structuredOutputs:true},
 pricing:{currency:"USD",unit:"USD_PER_MILLION_TOKENS",standard:{input,output},caching:{mode:"implicit",cachedInput:input*.2},batch:{input:input*.5,output:output*.5},metadata:{source:"https://example.com",lastVerified:"2026-12-26"}},
 qualityTiers:(["chat","classification-extraction","summarisation"] as TaskType[]).map(taskType=>({taskType,tier,source:"test",lastEvaluated:"2026-12-26"}))
});
const line=(taskType:TaskType="chat")=>({id:"line",modelId:"frontier",provider:"openai",requestsPerMonth:10000,inputTokens:1000,outputTokens:200,taskType,qualityRequirement:"good-enough" as const,repeatedPrefixShare:.4,batchEligibleShare:.3});
describe("cost levers",()=>{
 const frontier=make("frontier","frontier",10,20),mid=make("mid","mid-tier",4,8),small=make("small","small",1,2);
 it("applies the committed-capacity discount exactly once after other levers",()=>{const r=optimizeWorkload({lines:[line()]},[frontier,mid,small]);const w=r.workloads[0];expect(w.savings.committedCapacity).toBeCloseTo((w.optimizedCost/.8)*.2);});
 it("attributes levers without double counting",()=>{const r=optimizeWorkload({lines:[line()]},[frontier,mid,small]);const s=r.workloads[0].savings;expect(s.modelDowngrade+s.batchProcessing+s.promptCaching+s.routing+s.committedCapacity).toBeCloseTo(r.workloads[0].monthlySavings);});
 it("uses batch-eligible share in cost calculation",()=>{const r=optimizeWorkload({lines:[{...line(),batchEligibleShare:1}]},[frontier,mid,small]);expect(r.workloads[0].savings.batchProcessing).toBeGreaterThan(0);});
 it("routes a portion of easy extraction traffic to a small model",()=>{const r=optimizeWorkload({lines:[line("classification-extraction")]},[frontier,mid,small]);expect(r.workloads[0].savings.routing).toBeGreaterThan(0);});
 it("does not apply easy-task routing to chat",()=>{const r=optimizeWorkload({lines:[line("chat")]},[frontier,mid,small]);expect(r.workloads[0].savings.routing).toBe(0);});
});
