import OpenAI from "openai";
import {env} from "~/env";
import type {AIProvider, InterviewQuestion, ChatMessage, FeedbackScores} from "./types";
import { getProviderPrompts, inferDifficultyFromRound } from "../prompts";
import {logAI} from "../logger";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const prompts = getProviderPrompts("groq");

export function createGroqProvider(): AIProvider {
    let client: OpenAI | null = null;

    const getClient = () => {
        if (!client) {
            const apiKey = env.GROQ_API_KEY;
            if (!apiKey) {
                throw new Error("GROQ_API_KEY is not configured");
            }
            client = new OpenAI({
                apiKey,
                baseURL: GROQ_BASE_URL,
            });
        }
        return client;
    };

    return {
        async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
            const c = getClient();
            const start = Date.now();
            const difficulty = inferDifficultyFromRound(round);
            const request = {company, role, round, difficulty};

            try {
                const response = await c.chat.completions.create({
                    model: DEFAULT_MODEL,
                    max_tokens: 4000,
                    temperature: 0.8,
                    messages: [
                        {role: "system", content: prompts.questionGeneration.system},
                        {
                            role: "user",
                            content: prompts.questionGeneration.user({ company, role, round, difficulty })
                        }
                    ],
                });
                console.log("[Api Response] -> " + JSON.stringify(response));
                const content = response.choices[0]?.message.content;
                if (!content) {
                    throw new Error("Unexpected response from Groq");
                }

                let questions;
                try {
                    questions = JSON.parse(content) as InterviewQuestion[];
                } catch {
                    const jsonMatch = content.match(/\[[\s\S]*]/);
                    if (jsonMatch) {
                        questions = JSON.parse(jsonMatch[0]) as InterviewQuestion[];
                    } else {
                        throw new Error("Could not find valid JSON in response");
                    }
                }

                const result = Array.isArray(questions) ? questions : [questions];
                logAI("Groq", "generateQuestions", request, result, Date.now() - start);
                return result;
            } catch (error) {
                logAI("Groq", "generateQuestions", request, null, Date.now() - start, error as Error);
                throw error;
            }
        },

        async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
            const c = getClient();
            const start = Date.now();
            const conversationHistory = messages.map(m => ({role: m.role, content: m.content}));
            conversationHistory.push({
                role: "user",
                content: prompts.interviewer.user({
                    question,
                    candidateCode,
                }),
            });
            const request = {messageCount: messages.length + 1, question: question.title};

            try {
                const response = await c.chat.completions.create({
                    model: DEFAULT_MODEL,
                    max_tokens: 500,
                    temperature: 0.8,
                    messages: [
                        {role: "system", content: prompts.interviewer.system},
                        ...conversationHistory
                    ],
                });

                const content = response.choices[0]?.message.content;
                if (!content) {
                    throw new Error("Unexpected response from Groq");
                }

                logAI("Groq", "getChatResponse", request, content, Date.now() - start);
                return content;
            } catch (error) {
                logAI("Groq", "getChatResponse", request, null, Date.now() - start, error as Error);
                throw error;
            }
        },

        async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
            const c = getClient();
            const start = Date.now();
            const request = {question: question.title, conversationLength: conversationHistory.length};

            try {
                const response = await c.chat.completions.create({
                    model: DEFAULT_MODEL,
                    max_tokens: 3000,
                    temperature: 0.8,
                    messages: [
                        {role: "system", content: prompts.feedback.system},
                        {
                            role: "user",
                            content: prompts.feedback.user({
                                question,
                                candidateCode,
                                conversationHistory,
                            })
                        }
                    ],
                });

                const content = response.choices[0]?.message.content;
                if (!content) {
                    throw new Error("Unexpected response from Groq");
                }

                const feedback = JSON.parse(content) as FeedbackScores;
                logAI("Groq", "generateFeedback", request, feedback, Date.now() - start);
                return feedback;
            } catch (error) {
                logAI("Groq", "generateFeedback", request, null, Date.now() - start, error as Error);
                throw error;
            }
        },
    };
}
