import { Database, KeyRound } from 'lucide-react';

export function SupabaseSetupNotice() {
  return (
    <div className="flex min-h-dvh flex-col justify-center px-5 py-10">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          <Database className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-800">
          Connect Supabase to Get Started
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          PipDay uses Supabase Auth and PostgreSQL to keep your tasks and
          streaks synced securely across devices.
        </p>

        <div className="mt-5 space-y-3 rounded-2xl bg-[#F8F7F4] p-4 text-xs text-slate-600">
          <div className="flex items-start gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <div>
              <p className="font-bold text-slate-800">1. Add environment variables</p>
              <p className="mt-0.5 text-slate-500">
                Copy <code className="rounded bg-stone-200/70 px-1 py-0.5">.env.example</code> to{' '}
                <code className="rounded bg-stone-200/70 px-1 py-0.5">.env.local</code> and fill in{' '}
                <code className="rounded bg-stone-200/70 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="rounded bg-stone-200/70 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <div>
              <p className="font-bold text-slate-800">2. Run the SQL schema</p>
              <p className="mt-0.5 text-slate-500">
                Execute <code className="rounded bg-stone-200/70 px-1 py-0.5">supabase/schema.sql</code> in
                your Supabase SQL Editor to create tables and RLS policies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
