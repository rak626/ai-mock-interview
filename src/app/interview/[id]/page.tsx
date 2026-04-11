"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { api } from "~/lib/api";

interface Interview {
  id: string;
  company: string;
  role: string;
  round: number;
  status: string;
  scheduled_at: Date | null;
  started_at: Date | null;
  exit_warning_count: number;
}

interface Question {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  topic: string;
  constraints: string | null;
  test_cases: string;
  starter_code: string;
}

interface InterviewQuestion {
  id: string;
  question_id: string;
  order: number;
  status: string;
  code: string | null;
  is_correct: boolean | null;
  question?: Question;
}

const ROLES = ["SDE I", "SDE II", "Senior SDE", "Staff Engineer", "Principal Engineer"] as const;

function getDurationByRole(role: string): number {
  const index = ROLES.indexOf(role as typeof ROLES[number]);
  if (index <= 1) return 30;
  if (index <= 3) return 40;
  return 45;
}

export default function InterviewSession({ params }: { params: Promise<{ id: string }> }) {
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [code, setCode] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [timeLeft, setTimeLeft] = useState(-1);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [exitWarningCount, setExitWarningCount] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState("java");
  const [isReadyToStart, setIsReadyToStart] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [waitingTimeLeft, setWaitingTimeLeft] = useState(0);
  const [isInterviewComplete, setIsInterviewComplete] = useState(false);
  const [interview, setInterview] = useState<Interview | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<InterviewQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const hasEnteredFullscreen = useRef(false);

  useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  useEffect(() => {
    if (!resolvedParams?.id) return;

    const fetchData = async () => {
      try {
        const [interviewData, questionsData] = await Promise.all([
          api.interview.getById(resolvedParams.id),
          api.question.getInterviewQuestions(resolvedParams.id),
        ]);
        setInterview(interviewData as Interview);
        setInterviewQuestions(questionsData as InterviewQuestion[]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load interview");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [resolvedParams?.id]);

  useEffect(() => {
    if (!interview || !resolvedParams?.id) return;

    if (interview.status === "scheduled" && interview.scheduled_at) {
      const scheduledTime = new Date(interview.scheduled_at).getTime();
      const now = Date.now();
      const timeUntilStart = scheduledTime - now;

      if (timeUntilStart > 0) {
        setIsWaiting(true);
        setWaitingTimeLeft(Math.ceil(timeUntilStart / 1000));

        const timer = setInterval(() => {
          setWaitingTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              handleStartInterview();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        return () => clearInterval(timer);
      } else {
        setIsWaiting(false);
      }
    } else {
      setIsWaiting(false);
    }
  }, [interview, resolvedParams?.id]);

  const handleStartInterview = async () => {
    if (!resolvedParams?.id) return;
    setIsWaiting(false);
    try {
      const updated = await api.interview.start(resolvedParams.id);
      setInterview(updated as Interview);
    } catch (err) {
      console.error("Failed to start interview:", err);
    }
  };

  useEffect(() => {
    if (!interview) return;

    if (interview.status === "in_progress") {
      const duration = getDurationByRole(interview.role);
      if (interview.started_at) {
        const elapsed = Math.floor((Date.now() - new Date(interview.started_at).getTime()) / 1000);
        setTimeLeft(Math.max(0, duration * 60 - elapsed));
      } else {
        setTimeLeft(duration * 60);
      }
      setExitWarningCount(interview.exit_warning_count || 0);

      if (!isReadyToStart && interviewQuestions.length === 0) {
        generateQuestions();
      }

      if (!hasEnteredFullscreen.current) {
        hasEnteredFullscreen.current = true;
        const enterFs = async () => {
          try {
            if (containerRef.current?.requestFullscreen) {
              await containerRef.current.requestFullscreen();
            }
          } catch {
            // ignore
          }
        };
        enterFs();
      }
    }
  }, [interview, isReadyToStart, interviewQuestions.length]);

  useEffect(() => {
    if (interviewQuestions.length > 0) {
      const firstIQ = interviewQuestions[0];
      if (firstIQ?.question) {
        const starterCode = String(firstIQ.question.starter_code || "");
        try {
          const parsed = JSON.parse(starterCode);
          setCode(parsed.python || "");
        } catch {
          setCode("// Write your solution here");
        }

        if (chatMessages.length === 0 && firstIQ.question) {
          const greeting = `Hello! I'm your AI interviewer. ${firstIQ.question.title}

Please start by explaining your approach to solve this problem. Think out loud about:
- What data structure would you use?
- What's the time and space complexity?
- Any edge cases to consider?

Once you've explained your approach, I'll let you know when to start coding.`;

          setChatMessages([{ role: "ai", content: greeting }]);
        }
      }
    }
  }, [interviewQuestions]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  useEffect(() => {
    if (timeLeft === 0 && resolvedParams?.id) {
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
  }, [timeLeft, resolvedParams?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || (e.altKey && e.key === "Tab")) {
        setShowExitWarning(true);
        if (resolvedParams?.id) {
          api.interview.incrementExitWarning(resolvedParams.id).catch(console.error);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resolvedParams?.id]);

  useEffect(() => {
    if (exitWarningCount >= 3 && resolvedParams?.id) {
      handleEndInterview();
    }
  }, [exitWarningCount]);

  const generateQuestions = async () => {
    if (!interview || !resolvedParams?.id) return;

    try {
      const questions = await api.ai.generateQuestions({
        company: interview.company,
        role: interview.role,
        round: interview.round,
      });

      const questionsArray = questions as { id: string }[];
      for (let i = 0; i < questionsArray.length; i++) {
        const qId = questionsArray[i]?.id;
        if (qId) {
          await api.question.addToInterview({
            interview_id: resolvedParams.id,
            question_id: qId,
            order: i,
          });
        }
      }

      const updatedQuestions = await api.question.getInterviewQuestions(resolvedParams.id);
      setInterviewQuestions(updatedQuestions as InterviewQuestion[]);
      setIsReadyToStart(true);
    } catch (err) {
      console.error("Failed to generate questions:", err);
      setIsReadyToStart(true);
    }
  };

  const handleEndInterview = async () => {
    if (!resolvedParams?.id) return;
    try {
      await api.interview.end(resolvedParams.id);
      setIsInterviewComplete(true);
    } catch (err) {
      console.error("Failed to end interview:", err);
      setIsInterviewComplete(true);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !resolvedParams?.id || !interviewQuestions[0]?.question) return;

    const currentQuestion = interviewQuestions[currentQuestionIndex]?.question;
    if (!currentQuestion) return;

    const userMessage = newMessage;
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setNewMessage("");

    try {
      const result = await api.ai.chat({
        interview_id: resolvedParams.id,
        question: {
          title: currentQuestion.title,
          description: currentQuestion.description,
        },
        candidate_code: code,
        message: userMessage,
      });
      setChatMessages((prev) => [...prev, { role: "ai", content: result.response }]);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleSubmitCode = async () => {
    if (!resolvedParams?.id || !interviewQuestions[0]?.question) return;

    const currentQuestion = interviewQuestions[currentQuestionIndex]?.question;
    if (!currentQuestion) return;

    const userMessage = `Here is my solution:\n\`\`\`${selectedLanguage}\n${code}\n\`\`\``;
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    try {
      const result = await api.ai.chat({
        interview_id: resolvedParams.id,
        question: {
          title: currentQuestion.title,
          description: currentQuestion.description,
        },
        candidate_code: code,
        message: userMessage,
      });
      setChatMessages((prev) => [...prev, { role: "ai", content: result.response }]);
    } catch (err) {
      console.error("Failed to submit code:", err);
    }
  };

  const currentIQ = interviewQuestions[currentQuestionIndex];
  const currentQuestion = currentIQ?.question;

  if (isWaiting && interview) {
    const formatWaitTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold">Interview Scheduled</h1>
          <p className="mb-2 text-xl text-slate-400">
            {interview.company} - {interview.role} - Round {interview.round}
          </p>
          <div className="mb-8 text-6xl font-bold text-blue-400">
            {formatWaitTime(waitingTimeLeft)}
          </div>
          <p className="mb-6 text-slate-400">Your interview starts in</p>
          <button
            onClick={handleStartInterview}
            className="rounded-lg bg-green-600 px-8 py-3 text-lg font-semibold hover:bg-green-700"
          >
            Start Now
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !isReadyToStart) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="mb-4 text-xl">
            {!isReadyToStart ? "Generating questions with AI..." : "Loading interview..."}
          </div>
          {!isReadyToStart && (
            <div className="text-sm text-slate-400 mb-6">This may take a moment...</div>
          )}
          <button
            onClick={() => setIsReadyToStart(true)}
            className="rounded-lg bg-blue-600 px-6 py-3 text-lg font-semibold hover:bg-blue-700"
          >
            Continue to Interview
          </button>
        </div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-xl">{error || "Interview not found"}</div>
      </div>
    );
  }

  if (isInterviewComplete) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="mb-4 text-6xl">✓</div>
          <h1 className="mb-4 text-3xl font-bold">Interview Completed!</h1>
          <p className="mb-8 text-slate-400">
            {interview.company} - {interview.role} - Round {interview.round}
          </p>
          <div className="flex flex-col gap-4">
            <Link href="/dashboard" className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700">
              Back to Dashboard
            </Link>
            <Link href="/interview/create" className="rounded-lg border border-slate-600 px-6 py-3 font-semibold hover:bg-slate-800">
              Practice Again
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    if (seconds < 0) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div ref={containerRef} className="flex h-screen flex-col bg-slate-900 text-white">
      <header className="flex items-center justify-between bg-slate-800 px-4 py-2 shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-semibold">{interview.company}</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-400">{interview.role}</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-400">Round {interview.round}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-lg font-bold ${timeLeft < 300 ? "text-red-500" : "text-white"}`}>
            {formatTime(timeLeft)}
          </span>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="rounded bg-slate-700 px-2 py-1 text-sm border border-slate-600"
          >
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="c">C</option>
            <option value="csharp">C#</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
          </select>
          <button onClick={handleSubmitCode} className="rounded bg-green-600 px-4 py-1 text-sm hover:bg-green-700">
            Submit
          </button>
          <button onClick={() => setShowExitWarning(true)} className="rounded bg-red-600 px-4 py-1 text-sm hover:bg-red-700">
            Exit
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 p-2 gap-2">
        <div className="flex w-1/2 flex-col min-h-0">
          <div className="flex-1 overflow-y-auto rounded-lg bg-slate-800 p-4 space-y-4 min-h-0">
            {chatMessages.length === 0 && (
              <div className="flex h-full items-center justify-center text-slate-500">
                <p>Start explaining your approach to solve this problem...</p>
              </div>
            )}

            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-700 text-white"
                }`}>
                  <div className="text-xs font-medium mb-1 opacity-70">
                    {msg.role === "user" ? "You" : "AI Interviewer"}
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="mt-2 flex gap-2 rounded-lg bg-slate-800 p-3 shrink-0">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Type your message... (Shift+Enter for new line)"
              rows={2}
              className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 text-sm resize-none"
            />
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>

        <div className="flex w-1/2 flex-col min-h-0">
          <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
            <CodeMirror
              value={code}
              height="100%"
              theme={oneDark}
              extensions={[python(), javascript()]}
              onChange={(value) => setCode(value)}
              className="h-full [&_.cm-editor]:h-full [&_.cm-scroller]:!overflow-auto"
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightSpecialChars: true,
                foldGutter: true,
                drawSelection: true,
                dropCursor: true,
                allowMultipleSelections: true,
                indentOnInput: true,
                syntaxHighlighting: true,
                bracketMatching: true,
                closeBrackets: true,
                autocompletion: true,
                rectangularSelection: true,
                crosshairCursor: true,
                highlightActiveLine: true,
                highlightSelectionMatches: true,
                closeBracketsKeymap: true,
                defaultKeymap: true,
                searchKeymap: true,
                historyKeymap: true,
                foldKeymap: true,
                completionKeymap: true,
                lintKeymap: true,
              }}
            />
          </div>
        </div>
      </div>

      {showExitWarning && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-50">
          <div className="rounded-lg bg-slate-800 p-6 text-center">
            <h3 className="mb-2 text-xl font-bold">End Interview?</h3>
            <p className="mb-4 text-slate-400">
              {exitWarningCount >= 2
                ? "This is your final warning. Exiting again will end the interview."
                : `Warning ${exitWarningCount + 1}/3: Are you sure you want to end the interview?`}
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowExitWarning(false)}
                className="rounded bg-blue-600 px-6 py-2 font-semibold hover:bg-blue-700"
              >
                Continue Interview
              </button>
              <button
                onClick={handleEndInterview}
                className="rounded bg-red-600 px-6 py-2 font-semibold hover:bg-red-700"
              >
                End Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
