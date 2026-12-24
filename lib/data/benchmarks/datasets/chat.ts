import { makeCases } from "./shared";

export const chatCases = makeCases(
  "chat",
  [
  {
    id: "chat-001",
    input: "Explain the difference between a process and a thread in operating systems.",
    criteria: ["A process has its own address space", "Threads share process memory"],
    checks: [{ type: 'contains', value: "address space" }, { type: 'contains', value: "share" }],
  },
  {
    id: "chat-002",
    input: "Explain why HTTPS is safer than HTTP.",
    criteria: ["TLS encrypts traffic", "certificate"],
    checks: [{ type: 'contains', value: "TLS" }, { type: 'contains', value: "certificate" }],
  },
  {
    id: "chat-003",
    input: "Describe what a database index does and one trade-off.",
    criteria: ["speeds up lookups", "storage", "writes"],
    checks: [{ type: 'contains', value: "lookup" }, { type: 'contains', value: "storage" }],
  },
  {
    id: "chat-004",
    input: "Explain the difference between TCP and UDP.",
    criteria: ["TCP is connection-oriented", "UDP is connectionless"],
    checks: [{ type: 'contains', value: "connection" }, { type: 'contains', value: "UDP" }],
  },
  {
    id: "chat-005",
    input: "What is a REST API? Give two characteristics.",
    criteria: ["resources", "HTTP methods", "stateless"],
    checks: [{ type: 'contains', value: "HTTP" }, { type: 'contains', value: "stateless" }],
  },
  {
    id: "chat-006",
    input: "Explain cache invalidation in simple terms.",
    criteria: ["stale data", "update or expire"],
    checks: [{ type: 'contains', value: "stale" }, { type: 'contains', value: "expire" }],
  },
  {
    id: "chat-007",
    input: "What is eventual consistency in distributed systems?",
    criteria: ["replicas", "converge"],
    checks: [{ type: 'contains', value: "replica" }, { type: 'contains', value: "converge" }],
  },
  {
    id: "chat-008",
    input: "Explain time complexity and why Big O is useful.",
    criteria: ["growth rate", "input size"],
    checks: [{ type: 'contains', value: "input size" }, { type: 'contains', value: "growth" }],
  },
  {
    id: "chat-009",
    input: "What is dependency injection?",
    criteria: ["dependencies", "external"],
    checks: [{ type: 'contains', value: "dependenc" }, { type: 'contains', value: "inject" }],
  },
  {
    id: "chat-010",
    input: "Explain the purpose of a load balancer.",
    criteria: ["distributes traffic", "healthy servers"],
    checks: [{ type: 'contains', value: "traffic" }, { type: 'contains', value: "server" }],
  }
  ],
);
