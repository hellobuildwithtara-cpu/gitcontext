import Link from "next/link";

const FEATURES = [
  { title: "Repository exploration", body: "Connect a public GitHub repository and browse how it is structured, split at real function, class and method boundaries." },
  { title: "Code search", body: "Every chunk is embedded and indexed, so the code that matters is found by meaning, not just by keyword." },
  { title: "Evidence-backed answers", body: "Answers cite exact files and line ranges, and say so plainly when the evidence is not there." },
];

export default function Welcome() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(16,185,129,0.18),transparent)]" />
      <main className="relative mx-auto flex min-h-screen max-w-4xl flex-col px-6 py-8 sm:py-12">
        <header className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-md bg-emerald-600 font-mono text-sm text-white">{"{ }"}</span>
          GitContext
        </header>

        <section className="flex flex-1 flex-col justify-center py-14 text-center sm:py-20">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Welcome to <span className="text-emerald-400">GitContext</span></h1>
          <p className="mt-4 text-lg font-medium text-slate-200 sm:text-xl">Your Developer Tool for Understanding Codebases.</p>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-400">
            Explore any repository, search its code by meaning, and get answers backed by evidence: every answer points to the real files and lines it came from.
          </p>
          <div className="mt-9">
            <Link href="/dashboard"
              className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-900/40 transition hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-auto">
              Get Started →
            </Link>
          </div>
        </section>

        <ul className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-left">
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.body}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
