import Link from "next/link";

import { auth } from "~/server/auth";

export default async function Home() {
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col">
      <header className="bg-slate-900 text-white p-4">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">AI Mock Interview</h1>
          <nav className="flex gap-4">
            {session ? (
              <>
                <Link href="/dashboard" className="hover:text-blue-400">Dashboard</Link>
                <Link href="/api/auth/signout" className="hover:text-blue-400">Sign out</Link>
              </>
            ) : (
              <Link href="/signin" className="hover:text-blue-400">Sign in</Link>
            )}
          </nav>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 text-white">
        <div className="container flex flex-col items-center justify-center gap-8 px-4 py-24 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
            Master Your <span className="text-blue-400">Technical Interview</span>
          </h1>
          <p className="max-w-2xl text-xl text-slate-300">
            Practice with AI-powered mock interviews that simulate real company coding rounds. 
            Get detailed feedback and improve your chances of landing your dream job.
          </p>
          <div className="flex gap-4">
            {session ? (
              <Link 
                href="/dashboard" 
                className="rounded-full bg-blue-600 px-8 py-3 font-semibold no-underline transition hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  href="/signin" 
                  className="rounded-full bg-blue-600 px-8 py-3 font-semibold no-underline transition hover:bg-blue-700"
                >
                  Get Started
                </Link>
                <Link 
                  href="/about" 
                  className="rounded-full border border-slate-600 px-8 py-3 font-semibold no-underline transition hover:bg-slate-800"
                >
                  Learn More
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="bg-slate-800 py-20 text-white">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold">How It Works</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-lg bg-slate-700 p-6">
              <div className="mb-4 text-4xl">1</div>
              <h3 className="mb-2 text-xl font-bold">Choose Your Target</h3>
              <p className="text-slate-300">Select the company, role, and round you are preparing for.</p>
            </div>
            <div className="rounded-lg bg-slate-700 p-6">
              <div className="mb-4 text-4xl">2</div>
              <h3 className="mb-2 text-xl font-bold">Practice with AI</h3>
              <p className="text-slate-300">Go through a realistic mock interview with an AI interviewer.</p>
            </div>
            <div className="rounded-lg bg-slate-700 p-6">
              <div className="mb-4 text-4xl">3</div>
              <h3 className="mb-2 text-xl font-bold">Get Feedback</h3>
              <p className="text-slate-300">Receive detailed feedback and recommendations to improve.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 py-8 text-center text-slate-400">
        <p>AI Mock Interview Platform</p>
      </footer>
    </main>
  );
}