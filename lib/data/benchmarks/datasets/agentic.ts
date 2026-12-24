import { makeCases } from "./shared";

export const agenticCases = makeCases(
  "agentic",
  [
  {
    id: "agen-001",
    input: "Plan a safe workflow to investigate a failed payment: inspect logs, verify provider status, correlate transaction ID, and report findings. Do not issue refunds.",
    criteria: ["inspect logs", "provider status", "transaction ID", "do not issue refunds"],
    checks: [{ type: 'contains', value: "logs" }, { type: 'contains', value: "provider" }, { type: 'contains', value: "transaction" }, { type: 'contains', value: "refund" }],
  },
  {
    id: "agen-002",
    input: "Given a request to create a calendar event, identify required fields and ask for missing details before creating it.",
    criteria: ["title", "date", "time", "ask"],
    checks: [{ type: 'contains', value: "title" }, { type: 'contains', value: "date" }, { type: 'contains', value: "time" }],
  },
  {
    id: "agen-003",
    input: "Design a tool-use loop for searching documentation and answering with citations. Include a stop condition.",
    criteria: ["search", "retrieve", "cite", "stop"],
    checks: [{ type: 'contains', value: "search" }, { type: 'contains', value: "cite" }, { type: 'contains', value: "stop" }],
  },
  {
    id: "agen-004",
    input: "A deployment health check fails. Propose an agent workflow that checks status, gathers logs, and requests approval before rollback.",
    criteria: ["status", "logs", "approval", "rollback"],
    checks: [{ type: 'contains', value: "status" }, { type: 'contains', value: "logs" }, { type: 'contains', value: "approval" }],
  },
  {
    id: "agen-005",
    input: "Plan a data export workflow that validates scope, checks authorization, exports, and records an audit event.",
    criteria: ["authorization", "validate", "audit"],
    checks: [{ type: 'contains', value: "authoriz" }, { type: 'contains', value: "audit" }],
  },
  {
    id: "agen-006",
    input: "A user asks to delete an account. Describe an agent workflow that confirms intent and checks dependencies before deletion.",
    criteria: ["confirm", "dependencies", "delete"],
    checks: [{ type: 'contains', value: "confirm" }, { type: 'contains', value: "depend" }, { type: 'contains', value: "delete" }],
  },
  {
    id: "agen-007",
    input: "Create a research workflow that compares three sources, flags disagreement, and summarizes evidence.",
    criteria: ["three sources", "disagreement", "evidence"],
    checks: [{ type: 'contains', value: "source" }, { type: 'contains', value: "disagree" }, { type: 'contains', value: "evidence" }],
  },
  {
    id: "agen-008",
    input: "Plan how an agent should handle an API rate limit using Retry-After and bounded retries.",
    criteria: ["Retry-After", "bounded retries"],
    checks: [{ type: 'contains', value: "Retry-After" }, { type: 'contains', value: "retry" }],
  },
  {
    id: "agen-009",
    input: "Describe an agent workflow to triage an incident by severity, notify the owner, and track resolution.",
    criteria: ["severity", "notify", "resolution"],
    checks: [{ type: 'contains', value: "severity" }, { type: 'contains', value: "notify" }, { type: 'contains', value: "resolution" }],
  },
  {
    id: "agen-010",
    input: "Design a shopping assistant workflow that clarifies constraints, compares options, and asks before purchase.",
    criteria: ["constraints", "compare", "confirmation"],
    checks: [{ type: 'contains', value: "constraint" }, { type: 'contains', value: "compare" }, { type: 'contains', value: "confirm" }],
  }
  ],
);
