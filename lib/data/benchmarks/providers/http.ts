export async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  timeoutMs = 60_000,
): Promise<{ data: any; latencyMs: number }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    let data: any;
    try { data = text ? JSON.parse(text) : {}; }
    catch { throw new Error(`Provider returned non-JSON (${response.status}).`); }

    if (!response.ok) {
      const message = data?.error?.message ?? data?.message ?? response.statusText;
      throw new Error(`Provider request failed (${response.status}): ${message}`);
    }

    return { data, latencyMs: Math.round(performance.now() - started) };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Provider request timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
