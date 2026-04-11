"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "~/lib/api";

const roles = [
  "SDE I", 
  "SDE II", 
  "Senior SDE", 
  "Staff Engineer", 
  "Principal Engineer"
] as const;

const rounds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function CreateInterview() {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<typeof roles[number]>("SDE I");
  const [round, setRound] = useState(1);
  const [scheduleType, setScheduleType] = useState<"now" | "later">("now");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    
    try {
      let scheduled_at: Date | undefined;
      if (scheduleType === "later" && scheduledDate && scheduledTime) {
        scheduled_at = new Date(`${scheduledDate}T${scheduledTime}`);
      }

      const result = await api.interview.create({
        company,
        role,
        round,
        scheduled_at,
      });

      if (result && typeof result === 'object' && 'id' in result) {
        router.push(`/interview/${(result as { id: string }).id}`);
      } else {
        console.error('[Create] Invalid response structure:', result);
      }
    } catch (error) {
      console.error("Failed to create interview:", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold hover:text-blue-400">
            AI Mock Interview
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-12">
        <h1 className="mb-8 text-3xl font-bold">Create New Interview</h1>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-slate-800 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Target Company</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g., Google, Amazon, Microsoft"
              className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as typeof roles[number])}
                className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 focus:border-blue-500 focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Round</label>
              <select
                value={round}
                onChange={(e) => setRound(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 focus:border-blue-500 focus:outline-none"
              >
                {rounds.map((r) => (
                  <option key={r} value={r}>
                    Round {r} {r >= 5 ? "(Final)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">When to start?</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setScheduleType("now")}
                className={`flex-1 rounded-lg px-4 py-3 font-medium ${
                  scheduleType === "now" 
                    ? "bg-blue-600" 
                    : "bg-slate-700 hover:bg-slate-600"
                }`}
              >
                Start Now
              </button>
              <button
                type="button"
                onClick={() => setScheduleType("later")}
                className={`flex-1 rounded-lg px-4 py-3 font-medium ${
                  scheduleType === "later" 
                    ? "bg-blue-600" 
                    : "bg-slate-700 hover:bg-slate-600"
                }`}
              >
                Schedule Later
              </button>
            </div>
          </div>

          {scheduleType === "later" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Time</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Link
              href="/dashboard"
              className="flex-1 rounded-lg border border-slate-600 px-6 py-3 text-center font-medium hover:bg-slate-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? "Creating..." : "Create Interview"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}