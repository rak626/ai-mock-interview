"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "~/lib/api";

export default function AdminDashboard() {
  const [users, setUsers] = useState<Array<{
    id: string;
    name: string | null;
    email: string;
    role: string;
    email_verified: Date | string | null;
    created_at: Date | string;
  }>>([]);
  const [stats, setStats] = useState({ totalUsers: 0, candidates: 0, admins: 0, verifiedEmails: 0 });
  const [activeTab, setActiveTab] = useState<"users" | "questions">("users");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersData = await api.auth.getAllUsers();
        setUsers(usersData as typeof users);
        setStats({
          totalUsers: (usersData as unknown[]).length,
          candidates: (usersData as unknown[]).filter((u: unknown) => (u as { role: string }).role === "candidate").length,
          admins: (usersData as unknown[]).filter((u: unknown) => (u as { role: string }).role === "admin" || (u as { role: string }).role === "super_admin").length,
          verifiedEmails: (usersData as unknown[]).filter((u: unknown) => (u as { email_verified: string | null }).email_verified).length,
        });
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: "candidate" | "admin") => {
    try {
      await api.auth.updateUserRole(userId, newRole);
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error("Failed to update role:", err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await api.auth.deleteUser(userId);
        setUsers(users.filter(u => u.id !== userId));
      } catch (err) {
        console.error("Failed to delete user:", err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold hover:text-blue-400">
            AI Mock Interview
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm hover:text-blue-400">Dashboard</Link>
            <span className="text-sm text-slate-400">|</span>
            <span className="text-sm font-semibold text-yellow-400">Admin</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Admin Dashboard</h1>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-slate-800 p-6">
            <h3 className="text-sm text-slate-400">Total Users</h3>
            <p className="text-3xl font-bold text-blue-400">{stats.totalUsers}</p>
          </div>
          <div className="rounded-lg bg-slate-800 p-6">
            <h3 className="text-sm text-slate-400">Candidates</h3>
            <p className="text-3xl font-bold text-green-400">{stats.candidates}</p>
          </div>
          <div className="rounded-lg bg-slate-800 p-6">
            <h3 className="text-sm text-slate-400">Admins</h3>
            <p className="text-3xl font-bold text-yellow-400">{stats.admins}</p>
          </div>
          <div className="rounded-lg bg-slate-800 p-6">
            <h3 className="text-sm text-slate-400">Verified Emails</h3>
            <p className="text-3xl font-bold text-purple-400">{stats.verifiedEmails}</p>
          </div>
        </div>

        <div className="mb-6 flex gap-4">
          <button
            onClick={() => setActiveTab("users")}
            className={`rounded-lg px-6 py-2 font-semibold ${
              activeTab === "users" ? "bg-blue-600" : "bg-slate-700"
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab("questions")}
            className={`rounded-lg px-6 py-2 font-semibold ${
              activeTab === "questions" ? "bg-blue-600" : "bg-slate-700"
            }`}
          >
            Questions
          </button>
        </div>

        {activeTab === "users" && (
          <div className="overflow-x-auto rounded-lg bg-slate-800">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="p-4 text-left text-sm font-semibold">Name</th>
                  <th className="p-4 text-left text-sm font-semibold">Email</th>
                  <th className="p-4 text-left text-sm font-semibold">Role</th>
                  <th className="p-4 text-left text-sm font-semibold">Verified</th>
                  <th className="p-4 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-700/50">
                    <td className="p-4">{user.name || "-"}</td>
                    <td className="p-4">{user.email}</td>
                    <td className="p-4">
                      <span className={`rounded px-2 py-1 text-xs font-medium ${
                        user.role === "super_admin" ? "bg-red-600" :
                        user.role === "admin" ? "bg-yellow-600" : "bg-green-600"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4">
                      {user.email_verified ? (
                        <span className="text-green-400">✓</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        {user.role !== "super_admin" && (
                          <>
                            {user.role === "candidate" ? (
                              <button
                                onClick={() => handleRoleChange(user.id, "admin")}
                                className="rounded bg-yellow-600 px-3 py-1 text-xs hover:bg-yellow-700"
                              >
                                Make Admin
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRoleChange(user.id, "candidate")}
                                className="rounded bg-slate-600 px-3 py-1 text-xs hover:bg-slate-700"
                              >
                                Remove Admin
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="rounded bg-red-600 px-3 py-1 text-xs hover:bg-red-700"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "questions" && (
          <div className="rounded-lg bg-slate-800 p-6 text-center">
            <p className="text-slate-400">Question management coming soon...</p>
          </div>
        )}
      </main>
    </div>
  );
}