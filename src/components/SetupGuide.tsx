import { Database, KeyRound, Rocket } from "lucide-react";

export function SetupGuide() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-2xl shadow-slate-200/50 backdrop-blur">
        <div className="mb-6 flex items-center gap-4">
          <div className="rounded-2xl bg-blue-600 p-4 text-white">
            <Database className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-slate-900">
              Finish the Neon setup
            </h1>
            <p className="text-sm text-slate-500">
              The app is already wired for Next.js + Neon. It just needs the server-only environment values before it can
              query the database.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <KeyRound className="mb-3 h-5 w-5 text-blue-600" />
            <p className="text-sm font-bold text-slate-900">1. Add secrets</p>
            <p className="mt-2 text-sm text-slate-500">
              Set <code>DATABASE_URL</code> and <code>AUTH_SECRET</code> in <code>.env.local</code> and in Vercel.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Database className="mb-3 h-5 w-5 text-blue-600" />
            <p className="text-sm font-bold text-slate-900">2. Bootstrap Neon</p>
            <p className="mt-2 text-sm text-slate-500">
              Run <code>npm run db:init</code> once to create tables, workflow stages, demo users, and a sample case.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Rocket className="mb-3 h-5 w-5 text-blue-600" />
            <p className="text-sm font-bold text-slate-900">3. Start or deploy</p>
            <p className="mt-2 text-sm text-slate-500">
              Use <code>npm run dev</code> locally, then deploy to Vercel after adding the same env vars there.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
