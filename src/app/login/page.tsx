'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!configured) {
    return <SupabaseSetupNotice />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        router.push('/');
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.split('@')[0],
              avatar_url: '🌱',
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push('/');
          router.refresh();
        } else {
          setNotice(
            'Account created! Check your inbox to confirm your email, then sign in.'
          );
          setMode('signin');
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col justify-center px-5 py-10">
      {/* Mascot Welcome Header */}
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 to-amber-50 shadow-sm">
          <svg
            viewBox="0 0 120 120"
            className="h-16 w-16 animate-mascot-float"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M60 32 C60 20 60 15 60 11"
              stroke="#0F766E"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M60 19 C50 9 40 13 42 21 C44 27 54 26 60 19 Z"
              fill="#34D399"
            />
            <path
              d="M60 17 C70 8 80 12 78 20 C76 26 66 25 60 17 Z"
              fill="#10B981"
            />
            <ellipse
              cx="60"
              cy="68"
              rx="36"
              ry="34"
              fill="#FFFFFF"
              stroke="#0F766E"
              strokeWidth="3.2"
            />
            <ellipse cx="38" cy="70" rx="5.5" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="82" cy="70" rx="5.5" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <circle cx="46" cy="61" r="4.5" fill="#1E293B" />
            <circle cx="74" cy="61" r="4.5" fill="#1E293B" />
            <path
              d="M51 73 Q60 81 69 73"
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
          PipDay
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Your warm daily to-do &amp; consistency companion
        </p>
      </div>

      {/* Auth Card */}
      <div className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#F8F7F4] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
              mode === 'signin'
                ? 'bg-white text-slate-800 shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-white text-slate-800 shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] py-3.5 pr-4 pl-10 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] py-3.5 pr-4 pl-10 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] py-3.5 pr-11 pl-10 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          {notice && (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 text-[15px] font-bold text-white shadow-sm transition-all hover:bg-teal-800 active:scale-[0.98] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Sign In' : 'Start Tracking'}
          </button>
        </form>
      </div>
    </div>
  );
}
