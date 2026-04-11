import { warmupOllama } from "~/lib/ai/providers/ollama";
import { requireSession, jsonSuccess } from "~/lib/api-helpers";

export async function POST() {
  await requireSession();
  await warmupOllama();
  return jsonSuccess({ success: true });
}