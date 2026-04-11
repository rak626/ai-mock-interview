const API_BASE = "/api";

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `API error: ${response.status}`);
  }

  return data as T;
}

export interface Interview {
  id: string;
  user_id: string;
  company: string;
  role: string;
  round: number;
  status: string;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration: number | null;
  exit_warning_count: number;
  created_at: string;
}

export interface Question {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  topic: string;
  constraints: string | null;
  test_cases: string;
  starter_code: string;
}

export interface InterviewQuestion {
  id: string;
  interview_id: string;
  question_id: string;
  order: number;
  status: string;
  code: string | null;
  is_correct: boolean | null;
  started_at: string | null;
  completed_at: string | null;
  question?: Question;
}

export interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  role: string;
  email_verified: string | null;
  created_at: string;
}

export interface ApiUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  email_verified: string | null;
  created_at: string | Date;
}

export const api = {
  interview: {
    getAll: () => fetchApi<Interview[]>("/interview", { method: "GET" }),
    getById: (id: string) => fetchApi<Interview>(`/interview/${id}`, { method: "GET" }),
    create: (data: { company: string; role: string; round: number; scheduled_at?: string }) =>
      fetchApi<Interview>("/interview", { method: "POST", body: JSON.stringify(data) }),
    start: (id: string) => fetchApi<Interview>(`/interview/${id}/start`, { method: "POST" }),
    end: (id: string) => fetchApi<Interview>(`/interview/${id}/end`, { method: "POST" }),
    incrementExitWarning: (id: string) => fetchApi<Interview>(`/interview/${id}/exit-warning`, { method: "POST" }),
  },

  question: {
    getAll: () => fetchApi<Question[]>("/question", { method: "GET" }),
    getById: (id: string) => fetchApi<Question>(`/question/${id}`, { method: "GET" }),
    addToInterview: (data: { interview_id: string; question_id: string; order: number }) =>
      fetchApi<InterviewQuestion>("/question/add", { method: "POST", body: JSON.stringify(data) }),
    getInterviewQuestions: (interview_id: string) =>
      fetchApi<InterviewQuestion[]>(`/question/interview?interview_id=${interview_id}`, { method: "GET" }),
    updateStatus: (id: string, data: { status: string; code?: string; is_correct?: boolean }) =>
      fetchApi<InterviewQuestion>(`/question/${id}/status`, { method: "PATCH", body: JSON.stringify(data) }),
    seed: () => fetchApi<{ seeded: number }>("/question/seed", { method: "POST" }),
  },

  ai: {
    generateQuestions: (data: { company: string; role: string; round: number }) =>
      fetchApi<Question[]>("/ai/generate", { method: "POST", body: JSON.stringify(data) }),
    chat: (data: { interview_id: string; question: { title: string; description: string }; candidate_code: string; message: string }) =>
      fetchApi<{ response: string }>("/ai/chat", { method: "POST", body: JSON.stringify(data) }),
    runCode: (data: { code: string; language: string; test_cases: { input: Record<string, unknown>; output: unknown }[] }) =>
      fetchApi<{ results: unknown; passed: boolean }>("/ai/run", { method: "POST", body: JSON.stringify(data) }),
    warmup: () => fetchApi<{ success: boolean }>("/ai/warmup", { method: "POST" }),
  },

  auth: {
    register: (data: { name: string; email: string; password: string }) =>
      fetchApi<{ success: boolean; message: string; userId: string }>("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    verifyEmail: (token: string) =>
      fetchApi<{ success: boolean; message: string }>("/auth/verify", { method: "POST", body: JSON.stringify({ token }) }),
    getProfile: () =>
      fetchApi<UserProfile>("/auth/profile", { method: "GET" }),
    getAllUsers: () =>
      fetchApi<ApiUser[]>("/auth/users", { method: "GET" }),
    updateUserRole: (userId: string, role: string) =>
      fetchApi<{ success: boolean; message: string }>("/auth/users", { method: "PATCH", body: JSON.stringify({ userId, role }) }),
    deleteUser: (userId: string) =>
      fetchApi<{ success: boolean; message: string }>("/auth/users?userId=" + userId, { method: "DELETE" }),
  },
};