import { makeCases } from "./shared";

export const ragQaCases = makeCases(
  "rag-qa",
  [
  {
    id: "rag--001",
    input: "Context: Redis is an in-memory data store often used for caching. Question: What role can Redis play in a web application?",
    criteria: ["in-memory", "cache"],
    checks: [{ type: 'contains', value: "Redis" }, { type: 'contains', value: "cache" }],
  },
  {
    id: "rag--002",
    input: "Context: Cursor pagination uses a stable sort key and a cursor to fetch the next page. Question: Why use cursor pagination?",
    criteria: ["stable sort", "next page"],
    checks: [{ type: 'contains', value: "cursor" }, { type: 'contains', value: "next" }],
  },
  {
    id: "rag--003",
    input: "Context: A vector database stores embeddings and supports similarity search. Question: What does similarity search retrieve?",
    criteria: ["similar embeddings", "semantic"],
    checks: [{ type: 'contains', value: "similar" }, { type: 'contains', value: "embedding" }],
  },
  {
    id: "rag--004",
    input: "Context: RAG retrieves relevant documents and provides them to a language model as context. Question: What are the two core stages?",
    criteria: ["retrieval", "generation"],
    checks: [{ type: 'contains', value: "retriev" }, { type: 'contains', value: "generation" }],
  },
  {
    id: "rag--005",
    input: "Context: Idempotency keys identify a logical request so retries do not repeat side effects. Question: Why use them?",
    criteria: ["retries", "duplicate side effects"],
    checks: [{ type: 'contains', value: "retry" }, { type: 'contains', value: "duplicate" }],
  },
  {
    id: "rag--006",
    input: "Context: A database transaction groups operations into an atomic unit. Question: What does atomicity mean?",
    criteria: ["all or nothing"],
    checks: [{ type: 'contains', value: "all" }, { type: 'contains', value: "nothing" }],
  },
  {
    id: "rag--007",
    input: "Context: A load balancer distributes incoming requests across backend instances. Question: What is its purpose?",
    criteria: ["distribute", "instances"],
    checks: [{ type: 'contains', value: "distribut" }, { type: 'contains', value: "instance" }],
  },
  {
    id: "rag--008",
    input: "Context: TLS authenticates a server and encrypts data in transit. Question: What protections does TLS provide?",
    criteria: ["authentication", "encryption"],
    checks: [{ type: 'contains', value: "authenticat" }, { type: 'contains', value: "encrypt" }],
  },
  {
    id: "rag--009",
    input: "Context: A message queue decouples producers from consumers and buffers work. Question: Why introduce a queue?",
    criteria: ["decouple", "buffer"],
    checks: [{ type: 'contains', value: "decouple" }, { type: 'contains', value: "buffer" }],
  },
  {
    id: "rag--010",
    input: "Context: A cache invalidation strategy expires or updates stale entries. Question: What problem does it address?",
    criteria: ["stale", "outdated"],
    checks: [{ type: 'contains', value: "stale" }, { type: 'contains', value: "outdat" }],
  }
  ],
);
