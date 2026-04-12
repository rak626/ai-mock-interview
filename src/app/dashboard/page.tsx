"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { api } from "~/lib/api";
import { interviewApi } from "~/lib/api/endpoints/interview";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [interviews, setInterviews] = useState<unknown[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated") {
      api.interview.getAll()
        .then((data) => setInterviews(Array.isArray(data) ? data as unknown[] : []))
        .catch(console.error)
        .finally(() => setIsLoading(false));

      api.ai.warmup().catch(console.error);
    }
  }, [status]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <p className="mb-4 text-xl">Please sign in to view your dashboard</p>
          <Link href="/api/auth/signin" className="rounded-lg bg-blue-600 px-6 py-2 font-semibold hover:bg-blue-700">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">AI Mock Interview</h1>
          <nav className="flex gap-4">
            <Link href="/dashboard" className="hover:text-blue-400">Dashboard</Link>
            <Link href="/profile" className="hover:text-blue-400">Profile</Link>
            <Link href="/api/auth/signout" className="hover:text-blue-400">Sign out</Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Welcome, {session?.user?.name || "Candidate"}</h2>
            <div className="mt-1 flex items-center gap-3">
              <span className="text-slate-400">Practice makes perfect</span>
              {(session?.user?.role === "admin" || session?.user?.role === "super_admin") && (
                <Link href="/admin" className="rounded bg-yellow-600 px-2 py-0.5 text-xs font-medium hover:bg-yellow-700">
                  Admin
                </Link>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            {(session?.user?.role === "admin" || session?.user?.role === "super_admin") && (
              <Link 
                href="/admin" 
                className="rounded-lg border border-yellow-600 px-4 py-2 font-semibold text-yellow-500 hover:bg-yellow-600/10"
              >
                Admin Panel
              </Link>
            )}
            <Link 
              href="/interview/create" 
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              + New Interview
            </Link>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-slate-800 p-6">
            <h4 className="font-semibold">Total Interviews</h4>
            <p className="text-3xl font-bold text-blue-400">{interviews?.length || 0}</p>
          </div>
          <div className="rounded-lg bg-slate-800 p-6">
            <h4 className="font-semibold">Completed</h4>
            <p className="text-3xl font-bold text-green-400">
              {interviews?.filter((i: unknown) => (i as { status: string }).status === "completed").length || 0}
            </p>
          </div>
          <div className="rounded-lg bg-slate-800 p-6">
            <h4 className="font-semibold">Scheduled</h4>
            <p className="text-3xl font-bold text-yellow-400">
              {interviews?.filter((i: unknown) => (i as { status: string }).status === "scheduled").length || 0}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-slate-800 p-6">
          <h3 className="mb-4 text-xl font-bold">Your Interviews</h3>
          
          {!interviews || interviews.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <p className="mb-4">No interviews yet. Start your first mock interview!</p>
              <Link 
                href="/interview/create" 
                className="inline-block rounded-lg bg-blue-600 px-6 py-2 font-semibold hover:bg-blue-700"
              >
                Create Interview
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview: unknown) => {
                const id = (interview as { id: string }).id;
                return (
                  <div 
                    key={id} 
                    className="flex items-center justify-between rounded-lg bg-slate-700 p-4"
                  >
                    <div className="flex-1">
                      <p className="font-semibold">{(interview as { company: string }).company} - {(interview as { role: string }).role}</p>
                      <p className="text-sm text-slate-400">
                        Round {(interview as { round: number }).round} • {(interview as { status: string }).status} • {(interview as { scheduledAt: string | null }).scheduledAt ? new Date((interview as { scheduledAt: string }).scheduledAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className={`rounded px-2 py-1 text-xs font-medium ${
                        (interview as { status: string }).status === "completed" ? "bg-green-600" :
                        (interview as { status: string }).status === "in_progress" ? "bg-blue-600" :
                        (interview as { status: string }).status === "scheduled" ? "bg-yellow-600" : "bg-slate-600"
                      }`}>
                        {(interview as { status: string }).status}
                      </span>
                      <button
                        onClick={async () => {
                          try {
                            await interviewApi.delete(id);
                            setInterviews(prev => prev.filter(i => (i as { id: string }).id !== id));
                          } catch (error) {
                            console.error('Failed to delete interview:', error);
                          }
                        }}
                        className="rounded p-2 text-slate-400 hover:bg-red-600/20 hover:text-red-400"
                        title="Delete interview"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}