import { env } from "~/env";

const JUDGE0_API_BASE = "https://judge0-ce.p.rapidapi.com";
const RAPIDAPI_KEY = env.JUDGE0_API_KEY;

interface ExecutionResult {
  stdout: string;
  stderr: string;
  compile_output: string;
  exit_code: number;
  time: string;
  memory: number;
}

interface TestCaseResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  time?: string;
  memory?: number;
}

const LANGUAGE_IDS: Record<string, number> = {
  python: 71,
  javascript: 63,
  java: 62,
  cpp: 54,
  c: 50,
};

export async function executeCode(
  sourceCode: string,
  language: string,
  input?: string
): Promise<ExecutionResult> {
  if (!RAPIDAPI_KEY) {
    throw new Error("JUDGE0_API_KEY is not configured");
  }

  const languageId = LANGUAGE_IDS[language.toLowerCase()];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const createResponse = await fetch(`${JUDGE0_API_BASE}/submissions?base64_encoded=false&wait=true`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
    },
    body: JSON.stringify({
      source_code: sourceCode,
      language_id: languageId,
      stdin: input || "",
    }),
  });

  if (!createResponse.ok) {
    throw new Error(`Failed to create submission: ${createResponse.statusText}`);
  }

  const result = await createResponse.json() as ExecutionResult;
  return result;
}

export async function runTestCases(
  sourceCode: string,
  language: string,
  testCases: { input: Record<string, unknown>; output: unknown }[]
): Promise<TestCaseResult[]> {
  const results: TestCaseResult[] = [];

  for (const testCase of testCases) {
    try {
      const inputString = Object.values(testCase.input).join("\n");
      const result = await executeCode(sourceCode, language, inputString);

      const actual = result.stdout.trim();
      const expected = String(testCase.output).trim();

      results.push({
        passed: result.exit_code === 0 && actual === expected,
        input: inputString,
        expected,
        actual,
        time: result.time,
        memory: result.memory,
      });
    } catch (error) {
      results.push({
        passed: false,
        input: Object.values(testCase.input).join("\n"),
        expected: String(testCase.output),
        actual: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    }
  }

  return results;
}

export async function checkSyntax(
  sourceCode: string,
  language: string
): Promise<{ valid: boolean; error?: string }> {
  try {
    const result = await executeCode(sourceCode, language, "");
    
    if (result.exit_code !== 0) {
      return {
        valid: false,
        error: result.stderr || result.compile_output || "Syntax error",
      };
    }
    
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}