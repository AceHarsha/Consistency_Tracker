'use client';

import { useState } from 'react';
import type { MascotMood } from '@/lib/motivation';

interface PipMascotProps {
  mood: MascotMood;
  speechLine: string;
  streak: number;
  completionRate: number;
}

const TAP_QUIPS: Record<MascotMood, string[]> = {
  ecstatic: [
    'High five! You are seriously on fire today!',
    'Look at that momentum — future-you is cheering!',
    'Every checkmark adds up. Proud of you!',
  ],
  focused: [
    'One tiny step right now beats ten plans later.',
    'Eyes on the next checkbox — you have got this!',
    'Progress > perfection. Keep tapping through!',
  ],
  worried: [
    'Pick the smallest 2-minute task. I believe in you!',
    'Even one checkmark turns the whole mood around!',
    'Deep breath! Let us rescue today together.',
  ],
};

export function PipMascot({
  mood,
  speechLine,
  streak,
  completionRate,
}: PipMascotProps) {
  const [tapCount, setTapCount] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  const displayLine =
    tapCount === 0
      ? speechLine
      : TAP_QUIPS[mood][(tapCount - 1) % TAP_QUIPS[mood].length];

  const handleTap = () => {
    setTapCount((c) => c + 1);
    setIsBouncing(true);
    window.setTimeout(() => setIsBouncing(false), 320);
  };

  const moodColors = {
    ecstatic: {
      cardBg: 'bg-gradient-to-br from-emerald-50 via-teal-50/70 to-amber-50/70',
      border: 'border-teal-200/80',
      bubbleBg: 'bg-white border-teal-100',
      badge: 'bg-emerald-100 text-emerald-800',
      bodyTop: '#FFFDF9',
      bodyBottom: '#ECFDF5',
      glow: '#99F6E4',
    },
    focused: {
      cardBg: 'bg-gradient-to-br from-white via-slate-50/80 to-amber-50/40',
      border: 'border-stone-200/90',
      bubbleBg: 'bg-white border-stone-200/80',
      badge: 'bg-amber-100 text-amber-800',
      bodyTop: '#FFFDF9',
      bodyBottom: '#F1F5F9',
      glow: '#FDE68A',
    },
    worried: {
      cardBg: 'bg-gradient-to-br from-rose-50/70 via-amber-50/40 to-stone-50',
      border: 'border-rose-200/80',
      bubbleBg: 'bg-white border-rose-100',
      badge: 'bg-rose-100 text-rose-700',
      bodyTop: '#FFFDF9',
      bodyBottom: '#FFF1F2',
      glow: '#FECDD3',
    },
  }[mood];

  const animClass =
    mood === 'ecstatic'
      ? 'animate-mascot-ecstatic'
      : mood === 'worried'
        ? 'animate-mascot-droop'
        : 'animate-mascot-float';

  return (
    <div
      className={`relative rounded-3xl border ${moodColors.border} ${moodColors.cardBg} p-4 shadow-[0_6px_24px_rgba(15,23,42,0.05)] transition-colors duration-300`}
    >
      <div className="flex items-center gap-3.5">
        {/* Interactive Pip SVG */}
        <button
          type="button"
          onClick={handleTap}
          aria-label="Tap Pip mascot for encouragement"
          className={`relative shrink-0 cursor-pointer select-none rounded-2xl p-1 transition-transform active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
            isBouncing ? 'scale-110' : ''
          }`}
        >
          <div className={`h-24 w-24 ${animClass}`}>
            <svg
              viewBox="0 0 140 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full drop-shadow-[0_6px_12px_rgba(15,118,110,0.14)]"
            >
              {/* Soft aura behind mascot */}
              <circle
                cx="70"
                cy="78"
                r="52"
                fill={moodColors.glow}
                opacity="0.45"
              />

              {/* Ecstatic sparkles */}
              {mood === 'ecstatic' && (
                <g className="animate-pulse">
                  <path
                    d="M22 36 L25 43 L32 46 L25 49 L22 56 L19 49 L12 46 L19 43 Z"
                    fill="#F59E0B"
                  />
                  <path
                    d="M118 32 L120 37 L125 39 L120 41 L118 46 L116 41 L111 39 L116 37 Z"
                    fill="#14B8A6"
                  />
                  <circle cx="114" cy="64" r="3.5" fill="#F97316" />
                </g>
              )}

              {/* Sprout on top of head */}
              <path
                d={
                  mood === 'worried'
                    ? 'M70 36 C70 28 65 22 60 22'
                    : 'M70 36 C70 24 70 18 70 14'
                }
                stroke="#0F766E"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d={
                  mood === 'worried'
                    ? 'M60 23 C49 21 44 29 50 34 C55 38 62 32 60 23 Z'
                    : 'M70 22 C60 12 48 15 50 24 C52 31 63 30 70 22 Z'
                }
                fill={mood === 'worried' ? '#86EFAC' : '#34D399'}
              />
              <path
                d={
                  mood === 'worried'
                    ? 'M62 24 C70 18 78 24 75 31 C72 36 64 31 62 24 Z'
                    : 'M70 20 C80 10 92 14 90 23 C88 30 77 29 70 20 Z'
                }
                fill={mood === 'ecstatic' ? '#FBBF24' : '#10B981'}
              />

              {/* Pebble body */}
              <ellipse
                cx="70"
                cy="80"
                rx="44"
                ry="41"
                fill="#FFFFFF"
                stroke="#0F766E"
                strokeWidth="3.5"
              />
              {/* Soft belly tint */}
              <ellipse
                cx="70"
                cy="95"
                rx="30"
                ry="20"
                fill={moodColors.bodyBottom}
              />

              {/* Little arms */}
              {mood === 'ecstatic' ? (
                <>
                  <path
                    d="M27 72 Q15 56 21 48"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M113 72 Q125 56 119 48"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </>
              ) : mood === 'worried' ? (
                <>
                  <path
                    d="M27 80 Q21 92 26 98"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M113 80 Q119 92 114 98"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M26 78 Q18 84 23 91"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M114 78 Q122 84 117 91"
                    stroke="#0F766E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* Cheeks */}
              <ellipse
                cx="43"
                cy="83"
                rx="6.5"
                ry="4"
                fill={mood === 'worried' ? '#BAE6FD' : '#FDA4AF'}
                opacity="0.75"
              />
              <ellipse
                cx="97"
                cy="83"
                rx="6.5"
                ry="4"
                fill={mood === 'worried' ? '#BAE6FD' : '#FDA4AF'}
                opacity="0.75"
              />

              {/* Facial expression per mood */}
              {mood === 'ecstatic' && (
                <>
                  {/* Happy arc eyes */}
                  <path
                    d="M47 72 Q53 63 59 72"
                    stroke="#1E293B"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M81 72 Q87 63 93 72"
                    stroke="#1E293B"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  {/* Big joyful open smile */}
                  <path
                    d="M57 83 Q70 98 83 83 Z"
                    fill="#F43F5E"
                    stroke="#1E293B"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {mood === 'focused' && (
                <>
                  {/* Blinking bright eyes */}
                  <g className="animate-mascot-blink">
                    <circle cx="53" cy="72" r="5.5" fill="#1E293B" />
                    <circle cx="51" cy="70" r="1.8" fill="#FFFFFF" />
                    <circle cx="87" cy="72" r="5.5" fill="#1E293B" />
                    <circle cx="85" cy="70" r="1.8" fill="#FFFFFF" />
                  </g>
                  {/* Determined brows */}
                  <path
                    d="M46 61 L59 63"
                    stroke="#0F766E"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M94 61 L81 63"
                    stroke="#0F766E"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Confident smile */}
                  <path
                    d="M60 85 Q70 93 80 85"
                    stroke="#1E293B"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                </>
              )}

              {mood === 'worried' && (
                <>
                  {/* Worried brows */}
                  <path
                    d="M45 64 Q52 60 58 58"
                    stroke="#475569"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M95 64 Q88 60 82 58"
                    stroke="#475569"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Puppy eyes */}
                  <g className="animate-mascot-blink">
                    <circle cx="53" cy="73" r="5.5" fill="#1E293B" />
                    <circle cx="51" cy="71" r="2" fill="#FFFFFF" />
                    <circle cx="87" cy="73" r="5.5" fill="#1E293B" />
                    <circle cx="85" cy="71" r="2" fill="#FFFFFF" />
                  </g>
                  {/* Sweat drop */}
                  <path
                    d="M104 54 C104 54 109 61 109 64 C109 66.8 106.8 69 104 69 C101.2 69 99 66.8 99 64 C99 61 104 54 104 54 Z"
                    fill="#38BDF8"
                  />
                  {/* Wobbly worried mouth */}
                  <path
                    d="M59 88 Q64.5 83 70 87 Q75.5 91 81 86"
                    stroke="#1E293B"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>
          </div>
        </button>

        {/* Speech Bubble + Status Pill */}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${moodColors.badge}`}
            >
              {mood === 'ecstatic'
                ? 'Ecstatic'
                : mood === 'worried'
                  ? 'Needs a nudge'
                  : 'Focused'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100/90 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
              {streak}d streak
            </span>
          </div>

          <div
            className={`relative rounded-2xl border ${moodColors.bubbleBg} px-3.5 py-2.5 shadow-xs`}
          >
            {/* Left pointer */}
            <span
              aria-hidden="true"
              className="absolute top-4 -left-1.5 h-3 w-3 rotate-45 border-b border-l border-inherit bg-white"
            />
            <p className="relative text-[13.5px] leading-snug font-semibold text-slate-700">
              {displayLine}
            </p>
          </div>

          <p className="mt-1.5 pl-1 text-[11px] font-medium text-slate-400">
            Today: {completionRate}% complete • Tap Pip for a boost
          </p>
        </div>
      </div>
    </div>
  );
}
