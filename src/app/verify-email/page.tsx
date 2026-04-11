"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "~/trpc/react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const verifyMutation = api.auth.verifyEmail.useMutation({
    onSuccess: () => {
      setStatus("success");
      setMessage("Your email has been verified! You can now sign in.");
    },
    onError: (error) => {
      setStatus("error");
      setMessage(error.message);
    },
  });

  useEffect(() => {
    if (token) {
      verifyMutation.mutate({ token });
    } else {
      setStatus("error");
      setMessage("Invalid verification link");
    }
  }, [token]);

  return (
    <main className="container mx-auto flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        {status === "loading" && (
          <>
            <div className="mb-4 text-6xl">⏳</div>
            <h1 className="mb-4 text-2xl font-bold">Verifying your email...</h1>
            <p className="text-slate-400">Please wait while we verify your email address.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mb-4 text-6xl">✓</div>
            <h1 className="mb-4 text-2xl font-bold">Email Verified!</h1>
            <p className="mb-6 text-slate-400">{message}</p>
            <Link
              href="/signin"
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              Sign In
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mb-4 text-6xl">✗</div>
            <h1 className="mb-4 text-2xl font-bold">Verification Failed</h1>
            <p className="mb-6 text-slate-400">{message}</p>
            <Link
              href="/signin"
              className="inline-block rounded-lg bg-slate-700 px-6 py-3 font-semibold hover:bg-slate-600"
            >
              Back to Sign In
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmail() {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold hover:text-blue-400">
            AI Mock Interview
          </Link>
        </div>
      </header>
      <Suspense fallback={
        <main className="container mx-auto flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
          <div className="text-center">
            <div className="mb-4 text-6xl">⏳</div>
            <h1 className="text-2xl font-bold">Loading...</h1>
          </div>
        </main>
      }>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}