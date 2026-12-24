import { makeCases } from "./shared";

export const classificationExtractionCases = makeCases(
  "classification-extraction",
  [
  {
    id: "clas-001",
    input: "Classify this support ticket: 'I was charged twice for my monthly plan.' Return category and sentiment.",
    criteria: ["billing", "negative"],
    checks: [{ type: 'contains', value: "billing" }, { type: 'contains', value: "negative" }],
  },
  {
    id: "clas-002",
    input: "Extract name, date, and amount: 'Riya paid ₹2,450 on 12 March 2026.'",
    criteria: ["Riya", "2450", "12 March 2026"],
    checks: [{ type: 'contains', value: "Riya" }, { type: 'contains', value: "2450" }, { type: 'contains', value: "March" }],
  },
  {
    id: "clas-003",
    input: "Classify: 'The app crashes whenever I upload a PDF.'",
    criteria: ["technical issue", "negative"],
    checks: [{ type: 'contains', value: "technical" }, { type: 'contains', value: "negative" }],
  },
  {
    id: "clas-004",
    input: "Extract order_id and status: 'Order #A-1049 is delayed in transit.'",
    criteria: ["A-1049", "delayed"],
    checks: [{ type: 'contains', value: "A-1049" }, { type: 'contains', value: "delayed" }],
  },
  {
    id: "clas-005",
    input: "Classify intent: 'Please cancel my subscription before renewal.'",
    criteria: ["cancellation"],
    checks: [{ type: 'contains', value: "cancel" }],
  },
  {
    id: "clas-006",
    input: "Extract product and quantity: 'Ship 3 USB-C hubs and 2 monitors.'",
    criteria: ["USB-C hubs", "3", "monitors", "2"],
    checks: [{ type: 'contains', value: "USB-C" }, { type: 'contains', value: "3" }, { type: 'contains', value: "monitor" }, { type: 'contains', value: "2" }],
  },
  {
    id: "clas-007",
    input: "Classify sentiment: 'The support team solved my issue quickly. Thank you!' ",
    criteria: ["positive"],
    checks: [{ type: 'contains', value: "positive" }],
  },
  {
    id: "clas-008",
    input: "Extract email and phone: 'Contact dev@example.com or call +1-202-555-0147.'",
    criteria: ["dev@example.com", "+1-202-555-0147"],
    checks: [{ type: 'contains', value: "dev@example.com" }, { type: 'contains', value: "202" }],
  },
  {
    id: "clas-009",
    input: "Classify priority: 'Production checkout is down for every customer.'",
    criteria: ["critical"],
    checks: [{ type: 'contains', value: "critical" }],
  },
  {
    id: "clas-010",
    input: "Extract city and country: 'The shipment is going to Pune, India.'",
    criteria: ["Pune", "India"],
    checks: [{ type: 'contains', value: "Pune" }, { type: 'contains', value: "India" }],
  }
  ],
);
