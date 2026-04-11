import { env } from "~/env";
import { warmupOllama } from "~/lib/ai/providers/ollama";
import { requireSession, jsonSuccess } from "~/lib/api-helpers";

export async function POST() {
  await requireSession();
  
  const provider = env.AI_PROVIDER || "ollama";
  console.log(`[AI Warmup] Warming up provider: ${provider}`);
  
  if (provider === "ollama") {
    await warmupOllama();
  } else {
    console.log(`[AI Warmup] Warmup not implemented for ${provider}`);
  }
  
  return jsonSuccess({ success: true, provider });
}