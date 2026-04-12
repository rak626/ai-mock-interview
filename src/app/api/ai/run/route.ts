import {z} from "zod";
import {runTestCases} from "~/lib/ai/judge0";
import {requireSession, jsonError, jsonSuccess} from "~/lib/api-helpers";

const runSchema = z.object({
    code: z.string(),
    language: z.enum(["python", "javascript", "java", "cpp", "c"]),
    testCases: z.array(z.object({
        input: z.record(z.unknown()),
        output: z.unknown(),
    })),
});

export async function POST(request: Request) {
    await requireSession();

    const body = await request.json();
    const parsed = runSchema.safeParse(body);

    if (!parsed.success) {
        return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
    }

    const {code, language, testCases} = parsed.data;

    try {
        const testCasesWithOutput = testCases.filter((tc) => tc.output !== undefined) as {
            input: Record<string, unknown>;
            output: unknown;
        }[];

        const results = await runTestCases(code, language, testCasesWithOutput);
        const passed = results.every((r) => r.passed);

        return jsonSuccess({results, passed});
    } catch (error) {
        console.error("[AI Run] Failed:", error);
        return jsonError("Failed to execute code", 500);
    }
}