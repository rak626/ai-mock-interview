import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewApi } from '~/lib/api/endpoints/interview';
import { questionApi } from '~/lib/api/endpoints/question';
import { aiApi } from '~/lib/api/endpoints/ai';
import { queryKeys } from '~/lib/api/query-keys';
import type { CreateInterviewInput, UpdateInterviewInput, InterviewQuestion } from '~/types';

export function useInterviews() {
  return useQuery({
    queryKey: queryKeys.interview.list(),
    queryFn: () => interviewApi.getAll(),
  });
}

export function useInterview(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.interview.detail(id ?? ''),
    queryFn: () => {
      if (!id) throw new Error('Interview ID is required');
      return interviewApi.getById(id);
    },
    enabled: !!id,
  });
}

export function useInterviewQuestions(interviewId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.interview.questions(interviewId ?? ''),
    queryFn: () => {
      if (!interviewId) throw new Error('Interview ID is required');
      return questionApi.getInterviewQuestions(interviewId);
    },
    enabled: !!interviewId,
    select: (data) => data as InterviewQuestion[],
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateInterviewInput) => interviewApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.all });
    },
  });
}

export function useUpdateInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInterviewInput }) =>
      interviewApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.all });
    },
  });
}

export function useStartInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => interviewApi.start(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.all });
    },
  });
}

export function useEndInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => interviewApi.end(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.all });
    },
  });
}

export function useIncrementExitWarning() {
  return useMutation({
    mutationFn: (id: string) => interviewApi.incrementExitWarning(id),
  });
}

export function useDeleteInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => interviewApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.all });
    },
  });
}

export function useGenerateQuestions() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (params: { interviewId: string; company: string; role: string; round: number }) => {
      console.log('[useGenerateQuestions] Starting:', params);
      const questions = await aiApi.generateQuestions({
        company: params.company,
        role: params.role,
        round: params.round,
      });
      console.log('[useGenerateQuestions] Got questions from AI:', questions.length);
      
      for (const question of questions) {
        console.log('[useGenerateQuestions] Adding question:', question.id);
        await questionApi.addToInterview({
          interview_id: params.interviewId,
          question_id: question.id,
          order: questions.indexOf(question),
        });
      }
      
      const result = await questionApi.getInterviewQuestions(params.interviewId);
      console.log('[useGenerateQuestions] Interview questions:', result.length);
      return result;
    },
    onSuccess: (_, { interviewId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interview.questions(interviewId) });
    },
  });
}

export function useChatMutation() {
  return useMutation({
    mutationFn: async (params: {
      interview_id: string;
      message: string;
      question?: { title: string; description: string };
      candidate_code?: string;
    }) => {
      return aiApi.chat(params);
    },
  });
}
