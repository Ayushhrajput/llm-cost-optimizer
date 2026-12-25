import "dotenv/config";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config({ path: ".env.local" });

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("OPENAI_API_KEY is missing");
}

const client = new OpenAI({ apiKey });

async function testOpenAI() {
  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: "Reply with exactly: Tokenwise API connection successful",
      max_output_tokens: 30,
    });

    console.log("SUCCESS:", response.output_text);
  } catch (error) {
    console.error("API ERROR:", error);
  }
}

testOpenAI();