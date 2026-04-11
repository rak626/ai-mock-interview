export const queryKeys = {
  interview: {
    all: ['interviews'] as const,
    list: () => [...queryKeys.interview.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.interview.all, 'detail', id] as const,
    questions: (id: string) => [...queryKeys.interview.all, 'questions', id] as const,
    messages: (id: string) => [...queryKeys.interview.all, 'messages', id] as const,
  },
  question: {
    all: ['questions'] as const,
    list: () => [...queryKeys.question.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.question.all, 'detail', id] as const,
  },
  user: {
    all: ['users'] as const,
    profile: () => [...queryKeys.user.all, 'profile'] as const,
    list: () => [...queryKeys.user.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.user.all, 'detail', id] as const,
  },
  ai: {
    all: ['ai'] as const,
    chat: (interviewId: string) => [...queryKeys.ai.all, 'chat', interviewId] as const,
  },
} as const;

export type QueryKeys = typeof queryKeys;
