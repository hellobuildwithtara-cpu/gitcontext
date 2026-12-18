"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError, api, type Repo, type User } from "@/lib/api";

const STYLE: Record<Repo["status"], string> = {
  pending: "bg-slate-700 text-slate-200", indexing: "bg-sky-900 text-sky-300",
  ready: "bg-emerald-900 text-emerald-300", failed: "bg-red-950 text-red-300",
};
const STAGE: Record<string, string> = { cloning: "Cloning repository", scanning: "Scanning files", embedding: "Chunking & embedding code" };

export function StatusBadge({ repo }: { repo: Repo }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${STYLE[repo.status]}`}>
      {repo.status === "indexing" && <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />}
      {repo.status}{repo.status === "indexing" && repo.stage ? ` · ${STAGE[repo.stage] ?? repo.stage}` : ""}
    </span>
  );
}

export const ErrorBanner = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-md border border-red-900 bg-red-950 p-3 text-sm text-red-300">{children}</p>
);

/**
 * Loads the visitor's private guest workspace (no sign-in). The first /auth/me call provisions the guest session cookie,
 * so pages must wait for it before firing other API calls (otherwise parallel requests would each create a guest).
 */
export function useUser() {
  const [state, setState] = useState<{ user: User | null; error: string | null }>({ user: null, error: null });
  useEffect(() => {
    api<User>("/auth/me").then((user) => setState({ user, error: null }))
      .catch((e) => setState({ user: null, error: e instanceof ApiError ? e.message : "Could not start your workspace." }));
  }, []);
  return state;
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <Link href="/dashboard" className="font-semibold tracking-tight">GitContext</Link>
          <Link href="/" className="rounded border border-slate-700 px-3 py-1 text-sm text-slate-400 hover:bg-slate-800">Home</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
