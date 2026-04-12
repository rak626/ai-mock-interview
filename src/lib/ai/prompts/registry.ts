import type { AIProviderType } from "../providers/types";
import { defaultPrompts } from "./default";
import { anthropicPrompts } from "./providers/anthropic";
import { googlePrompts } from "./providers/google";
import { groqPrompts } from "./providers/groq";
import { ollamaPrompts } from "./providers/ollama";
import { openAIPrompts } from "./providers/openai";
import type { PromptRegistry, ProviderPrompts } from "./types";

const promptRegistry: PromptRegistry = {
  anthropic: anthropicPrompts,
  openai: openAIPrompts,
  ollama: ollamaPrompts,
  google: googlePrompts,
  groq: groqPrompts,
};

export function getProviderPrompts(providerType: AIProviderType | string): ProviderPrompts {
  return promptRegistry[providerType as AIProviderType] ?? defaultPrompts;
}

