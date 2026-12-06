'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  LogOut,
  Mail,
  Save,
  Sparkles,
} from 'lucide-react';
import type { Profile } from '@/types/database';
import { createClient } from '@/lib/supabase/client';

interface ProfileViewProps {
  userId: string;
  email: string;
  profile: Profile | null;
  currentStreak: number;
  longestStreak: number;
  totalCompleted: number;
}

const AVATAR_PRESETS = [
  '🌱',
  '☀️',
  '🦊',
  '🐝',
  '🌿',
  '🔥',
  '⭐',
  '🌊',
];

export function ProfileView({
  userId,
  email,
  profile,
  currentStreak,
  longestStreak,
  totalCompleted,
}: ProfileViewProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '🌱');
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const displayName =
    fullName.trim() || email.split('@')[0] || 'Daily Tracker User';

  const isEmojiAvatar = !avatarUrl.startsWith('http');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.from('profiles').upsert({
        id: userId,
        full_name: fullName.trim() || null,
        avatar_url: avatarUrl.trim() || '🌱',
      });

      if (error) {
        setFeedback({ type: 'error', message: error.message });
      } else {
        setFeedback({ type: 'success', message: 'Profile saved!' });
        router.refresh();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="px-4 pt-5 pb-28">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Account & Stats
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-800">
            Profile
          </h1>
        </div>

        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition-all hover:bg-rose-100 active:scale-95 disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          Sign Out
        </button>
      </header>

      {/* Profile Hero Card */}
      <section className="mb-5 rounded-3xl border border-stone-200/90 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-4">
          <div className="flex h-18 w-18 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-amber-50 text-3xl shadow-xs">
            {isEmojiAvatar ? (
              <span aria-hidden="true">{avatarUrl || '🌱'}</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-extrabold text-slate-800">
              {displayName}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-slate-400">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{email}</span>
            </p>
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
              <Sparkles className="h-3 w-3" />
              Consistency Builder
            </div>
          </div>
        </div>

        {/* Highlight Stats */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-stone-100 pt-4">
          <div className="rounded-2xl bg-[#F8F7F4] p-3 text-center">
            <Flame className="mx-auto h-4 w-4 text-orange-500" />
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-800">
              {currentStreak}d
            </p>
            <p className="text-[10.5px] font-semibold text-slate-400">
              Current Streak
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F7F4] p-3 text-center">
            <Award className="mx-auto h-4 w-4 text-amber-500" />
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-800">
              {longestStreak}d
            </p>
            <p className="text-[10.5px] font-semibold text-slate-400">
              Best Streak
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F7F4] p-3 text-center">
            <CheckCircle2 className="mx-auto h-4 w-4 text-teal-600" />
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-800">
              {totalCompleted}
            </p>
            <p className="text-[10.5px] font-semibold text-slate-400">
              Total Done
            </p>
          </div>
        </div>
      </section>

      {/* Edit Profile Form */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <h3 className="mb-3 text-base font-extrabold text-slate-800">
          Personalize Profile
        </h3>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={60}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] px-4 py-3 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Pick Avatar Badge
            </span>
            <div className="grid grid-cols-8 gap-1.5">
              {AVATAR_PRESETS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatarUrl(emoji)}
                  className={`flex aspect-square items-center justify-center rounded-xl border text-lg transition-all active:scale-90 ${
                    avatarUrl === emoji
                      ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-200'
                      : 'border-stone-200 bg-[#F8F7F4] hover:bg-stone-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {feedback && (
            <p
              className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {feedback.message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 text-sm font-bold text-white shadow-xs transition-all hover:bg-teal-800 active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile
          </button>
        </form>
      </section>
    </div>
  );
}
