import {getAIProvider, getProviderName} from "./factory";

export async function generateInterviewQuestions(
    company: string,
    role: string,
    round: number
) {
    const provider = getAIProvider();
    return provider.generateQuestions(company, role, round);
}

export async function getAIInterviewerResponse(
    messages: { role: "user" | "assistant"; content: string }[],
    question: {
        title: string;
        description: string;
        difficulty: string;
        topic: string;
        constraints: string;
        testCases: unknown[];
        starterCode: Record<string, string>;
        timeEstimate: number
    },
    candidateCode: string
) {
    const provider = getAIProvider();
    return provider.getChatResponse(messages, {
        title: question.title,
        description: question.description,
        difficulty: question.difficulty as "easy" | "medium" | "hard",
        topic: question.topic,
        constraints: question.constraints,
        testCases: question.testCases as { input: Record<string, unknown>; output: unknown }[],
        starterCode: question.starterCode,
        timeEstimate: question.timeEstimate,
    }, candidateCode);
}

export async function generateFeedback(
    question: {
        title: string;
        description: string;
        difficulty: string;
        topic: string;
        constraints: string;
        testCases: unknown[];
        starterCode: Record<string, string>;
        timeEstimate: number
    },
    candidateCode: string,
    conversationHistory: { role: "user" | "assistant"; content: string }[]
) {
    const provider = getAIProvider();
    return provider.generateFeedback({
        title: question.title,
        description: question.description,
        difficulty: question.difficulty as "easy" | "medium" | "hard",
        topic: question.topic,
        constraints: question.constraints,
        testCases: question.testCases as { input: Record<string, unknown>; output: unknown }[],
        starterCode: question.starterCode,
        timeEstimate: question.timeEstimate,
    }, candidateCode, conversationHistory);
}

export function getCurrentProvider() {
    return getProviderName();
}