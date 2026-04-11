import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { eq } from "drizzle-orm";

export default async function Profile() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/signin");
  }

  const [user] = await db
    .select({
      name: users.name,
      email: users.email,
      emailVerified: users.email_verified,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) {
    redirect("/signin");
  }

  const profile = {
    name: user.name,
    email: user.email,
    email_verified: user.emailVerified,
    role: user.role ?? "candidate",
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold hover:text-blue-400">
            AI Mock Interview
          </Link>
          <nav className="flex gap-4">
            <Link href="/dashboard" className="hover:text-blue-400">Dashboard</Link>
            <Link href="/api/auth/signout" className="hover:text-blue-400">Sign out</Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Profile</h1>

        <div className="space-y-6">
          <div className="rounded-lg bg-slate-800 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Account Information</h2>
              <span className={`rounded px-3 py-1 text-sm font-medium ${
                profile.role === "super_admin" ? "bg-red-600" :
                profile.role === "admin" ? "bg-yellow-600" : "bg-green-600"
              }`}>
                {profile.role}
              </span>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between border-b border-slate-700 pb-4">
                <span className="text-slate-400">Name</span>
                <span>{profile.name || "Not set"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-4">
                <span className="text-slate-400">Email</span>
                <span>{profile.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email Verified</span>
                <span>
                  {profile.email_verified ? (
                    <span className="text-green-400">✓ Verified</span>
                  ) : (
                    <span className="text-yellow-400">Not verified</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-800 p-6">
            <h2 className="mb-4 text-xl font-semibold">Account Actions</h2>
            <div className="space-y-3">
              <Link 
                href="/dashboard"
                className="block rounded-lg bg-blue-600 px-4 py-2 text-center font-semibold hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
              <Link 
                href="/interview/create"
                className="block rounded-lg border border-slate-600 px-4 py-2 text-center font-semibold hover:bg-slate-700"
              >
                Start New Interview
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}