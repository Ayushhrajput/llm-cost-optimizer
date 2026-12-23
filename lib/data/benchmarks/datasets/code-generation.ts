import type { BenchmarkCase } from "../types";

export const codeGenerationCases: BenchmarkCase[] = [
  {
    id: "code-001",
    taskType: "code-generation",
    input: "Implement binary search in TypeScript.",
    expectedOutput: "A correct binary search implementation.",
    evaluationCriteria: [
      "Correct handling of sorted arrays",
      "Correct handling of missing elements",
      "Correct handling of empty arrays",
      "O(log n) time complexity",
      "Valid TypeScript",
    ],
  },
  {
    id: "code-002",
    taskType: "code-generation",
    input: "Implement a function to detect a cycle in a linked list.",
    expectedOutput: "A correct cycle detection implementation.",
    evaluationCriteria: [
      "Correct cycle detection",
      "Correct handling of null",
      "O(n) time complexity",
      "O(1) auxiliary space",
    ],
  },
];
