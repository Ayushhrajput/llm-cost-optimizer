import {describe,it,expect} from "vitest";
import {intakeOutputSchema} from "./intakeSchema";
const valid={lines:[{provider:"openai",modelId:"gpt-5-nano",requestsPerMonth:1000,inputTokens:500,outputTokens:100,taskType:"chat",qualityRequirement:"good-enough",repeatedPrefixShare:0.2,batchEligibleShare:0.1,inferredFields:[]}]};
describe("plain-English intake output validation",()=>{
 it("accepts a complete structured extraction",()=>expect(intakeOutputSchema.safeParse(valid).success).toBe(true));
 it("rejects non-numeric token estimates",()=>expect(intakeOutputSchema.safeParse({...valid,lines:[{...valid.lines[0],inputTokens:"many"}]}).success).toBe(false));
 it("rejects percentages outside the 0–1 range",()=>expect(intakeOutputSchema.safeParse({...valid,lines:[{...valid.lines[0],repeatedPrefixShare:120}]}).success).toBe(false));
});
