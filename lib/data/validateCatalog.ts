import { models } from "./models";

const ids = models.map((model) => model.id);

const duplicateIds = ids.filter(
  (id, index) => ids.indexOf(id) !== index
);

const invalidModels = models.filter((model) => {
  const { standard, caching, batch } = model.pricing;

  const prices = [
    standard.input,
    standard.output,
    caching?.cachedInput,
    ...(caching?.mode === "explicit" ? caching.writes.map((write) => write.price) : []),
    batch?.input,
    batch?.output,
  ];

  return (
    prices.some(
      (price) =>
        price !== undefined &&
        (!Number.isFinite(price) || price < 0)
    ) ||
    !model.pricing.metadata.source ||
    !model.pricing.metadata.lastVerified
  );
});

const requiredProviders = ["openai", "anthropic", "gemini", "mistral", "deepseek", "groq"];
const missingProviders = requiredProviders.filter((provider) => !models.some((model) => model.provider === provider));

console.log("Total models:", models.length);
console.log("Providers:", [...new Set(models.map((model) => model.provider))]);
console.log("Duplicate IDs:", duplicateIds);
console.log("Missing providers:", missingProviders);
console.log("Invalid models:", invalidModels);

if (
  models.length < 15 ||
  duplicateIds.length > 0 ||
  invalidModels.length > 0 ||
  missingProviders.length > 0
) {
  throw new Error("Model catalog validation failed.");
}

console.log("Model catalog validation passed.");
