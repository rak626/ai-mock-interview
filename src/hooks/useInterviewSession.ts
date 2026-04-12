import { useState, useCallback, useEffect, useRef } from 'react';
import {
  useInterview,
  useInterviewQuestions,
  useStartInterview,
  useEndInterview,
  useIncrementExitWarning,
  useGenerateQuestions,
  useChatMutation,
} from './useInterview';
import { getDurationByRole } from '~/types';
import type { Interview, InterviewQuestion, ChatMessage } from '~/types';

const DEFAULT_JAVA_STARTER = `class Solution {
    public int solve(int[] nums) {
        // Write your solution here
        return 0;
    }
}`;

const DEFAULT_STARTER_BY_LANGUAGE: Record<string, string> = {
  java: DEFAULT_JAVA_STARTER,
  python: `def solve(nums):
    # Write your solution here
    return 0`,
  javascript: `function solve(nums) {
  // Write your solution here
  return 0;
}`,
  typescript: `function solve(nums: number[]): number {
  // Write your solution here
  return 0;
}`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& nums) {
    // Write your solution here
    return 0;
}`,
  c: `int solve(int* nums, int numsSize) {
    // Write your solution here
    return 0;
}`,
  csharp: `public class Solution {
    public int Solve(int[] nums) {
        // Write your solution here
        return 0;
    }
}`,
  go: `package main

func solve(nums []int) int {
    // Write your solution here
    return 0
}`,
  rust: `fn solve(nums: Vec<i32>) -> i32 {
    // Write your solution here
    0
}`,
};

function getFallbackStarterCode(language: string): string {
  return DEFAULT_STARTER_BY_LANGUAGE[language] ?? DEFAULT_JAVA_STARTER;
}

function pickStarterCode(starterCodeMap: Record<string, unknown>, language: string): string {
  const direct = starterCodeMap[language];
  if (typeof direct === 'string' && direct.trim().length > 0) {
    return direct;
  }

  const java = starterCodeMap.java;
  if (typeof java === 'string' && java.trim().length > 0) {
    return java;
  }

  const python = starterCodeMap.python;
  if (typeof python === 'string' && python.trim().length > 0) {
    return python;
  }

  const javascript = starterCodeMap.javascript;
  if (typeof javascript === 'string' && javascript.trim().length > 0) {
    return javascript;
  }

  for (const value of Object.values(starterCodeMap)) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }

  return getFallbackStarterCode(language);
}

export interface UseInterviewSessionOptions {
  interviewId: string;
}

export interface UseInterviewSessionReturn {
  interview: Interview | undefined;
  questions: InterviewQuestion[];
  chatMessages: ChatMessage[];
  code: string;
  selectedLanguage: string;
  timeLeft: number;
  showExitWarning: boolean;
  exitWarningCount: number;
  isLoading: boolean;
  isSubmitting: boolean;
  isReady: boolean;
  isWaiting: boolean;
  isComplete: boolean;
  error: string | null;
  isFullscreen: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  
  sendMessage: (content: string) => Promise<void>;
  submitCode: () => Promise<void>;
  startInterview: () => Promise<void>;
  endInterview: () => Promise<void>;
  setShowExitWarning: (show: boolean) => void;
  setSelectedLanguage: (lang: string) => void;
  setCode: (code: string) => void;
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
}

export function useInterviewSession({
  interviewId,
}: UseInterviewSessionOptions): UseInterviewSessionReturn {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('java');
  const [code, setCode] = useState(() => getFallbackStarterCode('java'));
  const [timeLeft, setTimeLeft] = useState(-1);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [exitWarningCount, setExitWarningCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const hasEnteredFullscreen = useRef(false);
  const hasGeneratedQuestions = useRef(false);
  
  const { data: interview, isLoading: isLoadingInterview, refetch: refetchInterview } = useInterview(interviewId);
  const { data: questions = [], isLoading: isLoadingQuestions, refetch: refetchQuestions } = useInterviewQuestions(interviewId);
  const isLoading = isLoadingInterview || isLoadingQuestions;
  const startInterviewMutation = useStartInterview();
  const endInterviewMutation = useEndInterview();
  const incrementWarningMutation = useIncrementExitWarning();
  const generateQuestionsMutation = useGenerateQuestions();
  const chatMutation = useChatMutation();

  useEffect(() => {
    if (generateQuestionsMutation.isError) {
      console.error('[Session] Failed to generate questions:', generateQuestionsMutation.error);
    }
    if (generateQuestionsMutation.isSuccess) {
      console.log('[Session] Questions generated successfully');
    }
  }, [generateQuestionsMutation.isError, generateQuestionsMutation.isSuccess]);

  useEffect(() => {
    if (interview?.status === 'scheduled' && interview.scheduled_at) {
      const scheduledTime = new Date(interview.scheduled_at).getTime();
      const now = Date.now();
      const timeUntilStart = scheduledTime - now;
      setIsWaiting(timeUntilStart > 0);
    } else {
      setIsWaiting(false);
    }
  }, [interview?.status, interview?.scheduled_at]);

  useEffect(() => {
    if (interview?.status === 'in_progress') {
      console.log('[Session] Interview started, checking questions:', { 
        questionsCount: questions.length,
        hasGenerated: hasGeneratedQuestions.current 
      });
      
      const duration = getDurationByRole(interview.role);
      if (interview.started_at) {
        const elapsed = Math.floor((Date.now() - new Date(interview.started_at).getTime()) / 1000);
        setTimeLeft(Math.max(0, duration * 60 - elapsed));
      } else {
        setTimeLeft(duration * 60);
      }
      setExitWarningCount(interview.exit_warning_count || 0);

      if (questions.length === 0 && !hasGeneratedQuestions.current) {
        console.log('[Session] Generating questions for interview:', interviewId);
        hasGeneratedQuestions.current = true;
        generateQuestionsMutation.mutate({
          interviewId,
          company: interview.company,
          role: interview.role,
          round: interview.round,
        });
      }
    }
  }, [interview, questions.length, interviewId]);

  useEffect(() => {
    if (questions.length > 0 && chatMessages.length === 0) {
      const firstQuestion = questions[0]?.question;
      if (firstQuestion) {
        const rawStarterCode = firstQuestion.starter_code;
        try {
          const parsed =
            typeof rawStarterCode === 'string'
              ? (JSON.parse(rawStarterCode) as Record<string, unknown>)
              : typeof rawStarterCode === 'object' && rawStarterCode !== null
                ? (rawStarterCode as Record<string, unknown>)
                : {};
          setCode(pickStarterCode(parsed, selectedLanguage));
        } catch {
          setCode(getFallbackStarterCode(selectedLanguage));
        }

        const interviewerPrompt =
          firstQuestion.interviewerPrompt ||
          firstQuestion.interviewer_prompt ||
          firstQuestion.description;

        const greeting = `Hi, I will be your interviewer for this round.

Let us start with a problem.

${interviewerPrompt}

Take a moment to think through it. You do not need to code immediately.

Walk me through:
- Your understanding of the problem
- The approach you want to take
- Why you think it works
- Time and space complexity
- Edge cases you would handle

Feel free to think out loud. I will guide you if needed.`;

        setChatMessages([{ 
          id: crypto.randomUUID(), 
          role: 'ai' as const, 
          content: greeting,
        }]);
      }
    }
  }, [questions]);

  useEffect(() => {
    if (timeLeft === 0) {
      handleEndInterview();
    }
    if (timeLeft < 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    if (exitWarningCount >= 3) {
      handleEndInterview();
    }
  }, [exitWarningCount]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowExitWarning(true);
        incrementWarningMutation.mutate(interviewId);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [interviewId]);

  const handleStartInterview = useCallback(async () => {
    setIsWaiting(false);
    try {
      await startInterviewMutation.mutateAsync(interviewId);
    } catch (err) {
      console.error('Failed to start interview:', err);
    }
  }, [interviewId, startInterviewMutation]);

  const handleEndInterview = useCallback(async () => {
    try {
      await endInterviewMutation.mutateAsync(interviewId);
      setIsComplete(true);
    } catch (err) {
      console.error('Failed to end interview:', err);
      setIsComplete(true);
    }
  }, [interviewId, endInterviewMutation]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !interview) return;
    
    const currentQuestion = questions[0]?.question;
    
    const userMsg: ChatMessage = { 
      id: crypto.randomUUID(), 
      role: 'user', 
      content,
    };
    setChatMessages((prev) => [...prev, userMsg]);

    try {
      const result = await chatMutation.mutateAsync({
        interview_id: interviewId,
        message: content,
        question: currentQuestion ? {
          title: currentQuestion.title,
          description: currentQuestion.description,
        } : undefined,
        candidate_code: code,
      });
      
      const aiMsg: ChatMessage = { 
        id: crypto.randomUUID(), 
        role: 'ai', 
        content: result.response,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  }, [interview, interviewId, questions, code, chatMutation]);

  const submitCode = useCallback(async () => {
    if (!interview) return;
    
    const currentQuestion = questions[0]?.question;
    setIsSubmitting(true);
    
    const content = `Here is my solution:\n\`\`\`${selectedLanguage}\n${code}\n\`\`\``;
    const userMsg: ChatMessage = { 
      id: crypto.randomUUID(), 
      role: 'user', 
      content,
    };
    setChatMessages((prev) => [...prev, userMsg]);

    try {
      const result = await chatMutation.mutateAsync({
        interview_id: interviewId,
        message: content,
        question: currentQuestion ? {
          title: currentQuestion.title,
          description: currentQuestion.description,
        } : undefined,
        candidate_code: code,
      });
      
      const aiMsg: ChatMessage = { 
        id: crypto.randomUUID(), 
        role: 'ai', 
        content: result.response,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Failed to submit code:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [interview, interviewId, questions, selectedLanguage, code, chatMutation]);

  const enterFullscreen = useCallback(async () => {
    try {
      await containerRef.current?.requestFullscreen?.();
    } catch {
      // ignore
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      await document.exitFullscreen?.();
    } catch {
      // ignore
    }
  }, []);

  const isReady = questions.length > 0;

  return {
    interview,
    questions,
    chatMessages,
    code,
    selectedLanguage,
    timeLeft,
    showExitWarning,
    exitWarningCount,
    isLoading,
    isSubmitting,
    isReady,
    isWaiting,
    isComplete,
    error,
    isFullscreen,
    containerRef,
    sendMessage,
    submitCode,
    startInterview: handleStartInterview,
    endInterview: handleEndInterview,
    setShowExitWarning,
    setSelectedLanguage,
    setCode,
    enterFullscreen,
    exitFullscreen,
  };
}
