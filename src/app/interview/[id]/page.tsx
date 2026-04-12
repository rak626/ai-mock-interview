"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useInterviewSession } from "~/hooks";
import { Button, Spinner } from "~/components/ui";
import {
  WaitingRoom,
  InterviewHeader,
  ChatPanel,
  ChatInput,
  CodeEditor,
  ExitWarning,
} from "~/components/interview";

interface InterviewSessionPageProps {
  params: Promise<{ id: string }>;
}

export default function InterviewSessionPage({ params }: InterviewSessionPageProps) {
  const [interviewId, setInterviewId] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setInterviewId(p.id));
  }, [params]);

  if (!interviewId) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <Spinner size="lg" />
      </div>
    );
  }

  return <InterviewSessionContent interviewId={interviewId} />;
}

function InterviewSessionContent({ interviewId }: { interviewId: string }) {
  const hasEnteredFullscreen = useRef(false);
  
  const {
    interview,
    chatMessages,
    questions,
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
    containerRef,
    isFullscreen,
    sendMessage,
    submitCode,
    startInterview,
    endInterview,
    setShowExitWarning,
    setSelectedLanguage,
    setCode,
  } = useInterviewSession({ interviewId });

  useEffect(() => {
    console.log('[Page] State:', { 
      isLoading, 
      isReady, 
      isWaiting, 
      questionsCount: questions?.length,
      interviewStatus: interview?.status,
      isFullscreen 
    });
  }, [isLoading, isReady, isWaiting, questions, interview, isFullscreen]);

  if (isWaiting && interview) {
    return (
      <WaitingRoom
        interview={interview}
        scheduledAt={interview.scheduled_at ? new Date(interview.scheduled_at) : null}
        onStartNow={startInterview}
      />
    );
  }

  if (isLoading || !isReady) {
    return (
      <div className="fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <Spinner size="lg" />
          </div>
          <div className="mb-4 text-xl">
            {!isReady ? "Generating questions with AI..." : "Loading interview..."}
          </div>
          {!isReady && (
            <div className="mb-6 text-sm text-slate-400">This may take a moment...</div>
          )}
          <Button onClick={() => window.location.reload()} variant="primary">
            Continue to Interview
          </Button>
        </div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <p className="mb-4 text-xl text-red-400">{error || "Interview not found"}</p>
          <Link href="/dashboard">
            <Button variant="primary">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="mb-4 text-6xl">✓</div>
          <h1 className="mb-4 text-3xl font-bold">Interview Completed!</h1>
          <p className="mb-8 text-slate-400">
            {interview.company} - {interview.role} - Round {interview.round}
          </p>
          <div className="flex flex-col gap-4">
            <Link href="/dashboard">
              <Button variant="primary" fullWidth>Back to Dashboard</Button>
            </Link>
            <Link href="/interview/create">
              <Button variant="secondary" fullWidth>Practice Again</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleFirstInteraction = () => {
    if (!hasEnteredFullscreen.current) {
      hasEnteredFullscreen.current = true;
      console.log('[Fullscreen] Attempting browser fullscreen...');
      containerRef.current?.requestFullscreen?.()
        .then(() => console.log('[Fullscreen] Browser fullscreen succeeded'))
        .catch((err) => console.log('[Fullscreen] Browser fullscreen blocked:', err.message));
    }
  };

  const currentQuestion = questions[0]?.question;

  return (
    <div 
      ref={containerRef as React.RefObject<HTMLDivElement>} 
      className={`flex flex-col bg-slate-900 text-white ${isFullscreen ? 'fixed inset-0 z-[9999] h-screen w-screen' : 'h-screen'}`}
      onClick={handleFirstInteraction}
    >
      <InterviewHeader
        interview={interview}
        question={currentQuestion}
        timeLeft={timeLeft}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        onSubmit={submitCode}
        onExit={() => setShowExitWarning(true)}
        isSubmitting={isSubmitting}
      />

      <div className="flex flex-1 min-h-0 p-2 gap-2">
        <div className="flex flex-col w-1/2 min-h-0">
          <ChatPanel messages={chatMessages} className="flex-1 min-h-0" />
          <ChatInput
            onSend={sendMessage}
            className="mt-2 shrink-0"
          />
        </div>

        <div className="flex flex-col w-1/2 min-h-0">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={selectedLanguage}
            className="flex-1 min-h-0"
          />
        </div>
      </div>

      <ExitWarning
        isOpen={showExitWarning}
        warningCount={exitWarningCount}
        onContinue={() => setShowExitWarning(false)}
        onExit={endInterview}
      />
    </div>
  );
}
