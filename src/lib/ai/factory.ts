import {env} from "~/env";
import type {AIProvider, AIProviderType} from "./providers/types";
import {createAnthropicProvider} from "./providers/anthropic";
import {createOpenAIProvider} from "./providers/openai";
import {createOllamaProvider} from "./providers/ollama";
import {createGoogleProvider} from "./providers/google";
import {createGroqProvider} from "./providers/groq";

let cachedProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
    if (cachedProvider) {
        return cachedProvider;
    }

    const providerType = (env.AI_PROVIDER as AIProviderType) || "anthropic";
    console.log(`[AI] Initializing provider: ${providerType}`);

    switch (providerType) {
        case "anthropic":
            cachedProvider = createAnthropicProvider();
            break;
        case "openai":
            cachedProvider = createOpenAIProvider();
            break;
        case "ollama":
            cachedProvider = createOllamaProvider();
            break;
        case "google":
            cachedProvider = createGoogleProvider();
            break;
        case "groq":
            cachedProvider = createGroqProvider();
            break;
        default:
            throw new Error(`Unknown AI provider: ${providerType}. Use one of: anthropic, openai, ollama, google, groq`);
    }

    console.log(`[AI] Provider initialized successfully: ${providerType}`);
    return cachedProvider;
}

export function getProviderName(): string {
    return (env.AI_PROVIDER as AIProviderType) || "anthropic";
}

export function clearCachedProvider(): void {
    cachedProvider = null;
}
