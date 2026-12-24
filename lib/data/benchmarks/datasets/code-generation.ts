import { makeCases } from "./shared";

export const codeGenerationCases = makeCases(
  "code-generation",
  [
  {
    id: "code-001",
    input: "Write a TypeScript binary search function returning the index or -1.",
    criteria: ["binary search", "sorted", "O(log n)"],
    checks: [{ type: 'contains', value: "while" }, { type: 'contains', value: "return -1" }],
  },
  {
    id: "code-002",
    input: "Write a TypeScript function that detects a linked-list cycle using Floyd's algorithm.",
    criteria: ["slow pointer", "fast pointer", "O(1) space"],
    checks: [{ type: 'contains', value: "slow" }, { type: 'contains', value: "fast" }],
  },
  {
    id: "code-003",
    input: "Write a function that removes duplicate numbers from an array while preserving order.",
    criteria: ["Set", "preserving order"],
    checks: [{ type: 'contains', value: "Set" }, { type: 'contains', value: "return" }],
  },
  {
    id: "code-004",
    input: "Implement a debounce utility in TypeScript.",
    criteria: ["timer", "clearTimeout"],
    checks: [{ type: 'contains', value: "clearTimeout" }, { type: 'contains', value: "setTimeout" }],
  },
  {
    id: "code-005",
    input: "Write a function that groups records by a string key.",
    criteria: ["reduce", "group"],
    checks: [{ type: 'contains', value: "reduce" }, { type: 'contains', value: "group" }],
  },
  {
    id: "code-006",
    input: "Implement a stack with push, pop, and peek operations in TypeScript.",
    criteria: ["push", "pop", "peek"],
    checks: [{ type: 'contains', value: "push" }, { type: 'contains', value: "pop" }, { type: 'contains', value: "peek" }],
  },
  {
    id: "code-007",
    input: "Write a function to merge two sorted number arrays in O(n+m).",
    criteria: ["two pointers", "O(n + m)"],
    checks: [{ type: 'contains', value: "while" }, { type: 'contains', value: "return" }],
  },
  {
    id: "code-008",
    input: "Implement a safe JSON parse helper that returns null for invalid JSON.",
    criteria: ["try", "catch"],
    checks: [{ type: 'contains', value: "try" }, { type: 'contains', value: "catch" }],
  },
  {
    id: "code-009",
    input: "Write a function that checks whether a string is a palindrome, ignoring case.",
    criteria: ["reverse", "case"],
    checks: [{ type: 'contains', value: "toLowerCase" }, { type: 'contains', value: "return" }],
  },
  {
    id: "code-010",
    input: "Implement an async retry helper with a maximum attempt count.",
    criteria: ["attempt", "catch", "maximum"],
    checks: [{ type: 'contains', value: "catch" }, { type: 'contains', value: "attempt" }],
  }
  ],
);
