import {describe,it,expect} from "vitest";
import {workloadSchema} from "./workloadSchema";
const line={id:"one",modelId:"m",provider:"openai",requestsPerMonth:100,inputTokens:1000,outputTokens:200,taskType:"chat",qualityRequirement:"good-enough",repeatedPrefixShare:.3,batchEligibleShare:.2};
describe("workload validation",()=>{
 it("accepts a valid multi-line workload",()=>expect(workloadSchema.safeParse({lines:[line,{...line,id:"two"}]}).success).toBe(true));
 it("rejects empty workloads",()=>expect(workloadSchema.safeParse({lines:[]}).success).toBe(false));
 it("rejects percentages over one",()=>expect(workloadSchema.safeParse({lines:[{...line,batchEligibleShare:1.5}]}).success).toBe(false));
});
