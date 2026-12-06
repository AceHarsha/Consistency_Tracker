'use client';

import { useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Flame, Plus, Sparkles } from 'lucide-react';
import type { Profile, Task, TaskPriority } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { computeConsistencyMetrics } from '@/lib/analytics-utils';
import { formatHeaderDate, toLocalDateKey } from '@/lib/date-utils';
import { getMotivationState } from '@/lib/motivation';
import { PipMascot } from './PipMascot';
import { TaskItem } from './TaskItem';
import { TaskSheet, type TaskFormValues } from './TaskSheet';

type FilterMode = 'all' | 'pending' | 'completed' | TaskPriority;
type DateScope = 'today' | 'all';

interface HomeDashboardProps {
  userId: string;
  profile: Profile | null;
  initialTasks: Task[];
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const FILTER_TABS: { key: FilterMode; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
];

export function HomeDashboard({
  userId,
  profile,
  initialTasks,
}: HomeDashboardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [dateScope, setDateScope] = useState<DateScope>('today');
  const [sheetState, setSheetState] = useState<{
    open: boolean;
    task: Task | null;
  }>({ open: false, task: null });
  const [toastError, setToastError] = useState<string | null>(null);
  const lastCelebratedRate = useRef<number>(0);

  const now = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toLocalDateKey(now), [now]);
  const hour = now.getHours();

  const firstName = useMemo(() => {
    const raw = profile?.full_name?.trim();
    if (!raw) return 'Friend';
    return raw.split(/\s+/)[0] || 'Friend';
  }, [profile]);

  const metrics = useMemo(
    () => computeConsistencyMetrics(tasks, now),
    [tasks, now]
  );

  const todayTasks = useMemo(
    () => tasks.filter((t) => t.due_date === todayKey),
    [tasks, todayKey]
  );

  const todayTotal = todayTasks.length;
  const todayCompleted = todayTasks.filter((t) => t.is_completed).length;
  const todayRate =
    todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  const motivation = useMemo(
    () =>
      getMotivationState({
        firstName,
        todayTotal,
        todayCompleted,
        currentStreak: metrics.currentStreak,
        yesterdayMissedStreak: metrics.yesterdayMissedStreak,
        hour,
      }),
    [
      firstName,
      todayTotal,
      todayCompleted,
      metrics.currentStreak,
      metrics.yesterdayMissedStreak,
      hour,
    ]
  );

  // Scoped & filtered + sorted (Pending before Completed, High priority grouped at top)
  const visibleTasks = useMemo(() => {
    const scoped =
      dateScope === 'today'
        ? tasks.filter((t) => t.due_date === todayKey)
        : tasks;

    const filtered = scoped.filter((t) => {
      if (filter === 'all') return true;
      if (filter === 'pending') return !t.is_completed;
      if (filter === 'completed') return t.is_completed;
      return t.priority === filter;
    });

    return [...filtered].sort((a, b) => {
      if (a.is_completed !== b.is_completed) {
        return a.is_completed ? 1 : -1;
      }
      if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (a.due_date !== b.due_date) {
        return a.due_date.localeCompare(b.due_date);
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [tasks, dateScope, todayKey, filter]);

  const highPriorityPending = useMemo(
    () => visibleTasks.filter((t) => !t.is_completed && t.priority === 'high'),
    [visibleTasks]
  );
  const otherVisibleTasks = useMemo(
    () => visibleTasks.filter((t) => t.is_completed || t.priority !== 'high'),
    [visibleTasks]
  );

  const fireCelebration = () => {
    try {
      confetti({
        particleCount: 65,
        spread: 68,
        origin: { y: 0.72 },
        colors: ['#0F766E', '#14B8A6', '#F59E0B', '#EF4444', '#34D399'],
      });
    } catch {
      // Ignore if canvas-confetti is unavailable in headless environments
    }
  };

  const handleToggleTask = async (target: Task) => {
    setToastError(null);
    const nextCompleted = !target.is_completed;
    const nextCompletedAt = nextCompleted ? new Date().toISOString() : null;

    // Optimistic update
    const nextTasks = tasks.map((t) =>
      t.id === target.id
        ? { ...t, is_completed: nextCompleted, completed_at: nextCompletedAt }
        : t
    );
    setTasks(nextTasks);

    // Check if today's tasks just reached 100%
    if (nextCompleted && target.due_date === todayKey) {
      const updatedToday = nextTasks.filter((t) => t.due_date === todayKey);
      const allDone =
        updatedToday.length > 0 && updatedToday.every((t) => t.is_completed);
      if (allDone && lastCelebratedRate.current < 100) {
        lastCelebratedRate.current = 100;
        fireCelebration();
      }
    } else if (!nextCompleted && target.due_date === todayKey) {
      lastCelebratedRate.current = 0;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from('tasks')
      .update({
        is_completed: nextCompleted,
        completed_at: nextCompletedAt,
      })
      .eq('id', target.id);

    if (error) {
      // Rollback optimistic update on failure
      setTasks(tasks);
      setToastError('Could not update task. Please check your connection.');
    }
  };

  const handleSaveTask = async (values: TaskFormValues, existingId?: string) => {
    setToastError(null);
    const supabase = createClient();

    if (existingId) {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          title: values.title,
          notes: values.notes || null,
          due_date: values.due_date,
          priority: values.priority,
        })
        .eq('id', existingId)
        .select()
        .single();

      if (error) throw new Error(error.message);
      setTasks((prev) => prev.map((t) => (t.id === existingId ? data : t)));
    } else {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: userId,
          title: values.title,
          notes: values.notes || null,
          due_date: values.due_date,
          priority: values.priority,
          is_completed: false,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      setTasks((prev) => [data, ...prev]);
      if (values.due_date !== todayKey) {
        setDateScope('all');
      }
    }
  };

  const handleDeleteTask = async (id: string) => {
    setToastError(null);
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));

    const supabase = createClient();
    const { error } = await supabase.from('tasks').delete().eq('id', id);

    if (error) {
      setTasks(previous);
      throw new Error(error.message);
    }
  };

  const hasHighGroup =
    highPriorityPending.length > 0 && filter !== 'high' && filter !== 'completed';

  return (
    <div className="px-4 pt-5 pb-28">
      {/* Header */}
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            {formatHeaderDate(now)}
          </p>
          <h1
            suppressHydrationWarning
            className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-800"
          >
            {motivation.greeting}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl border border-orange-200/80 bg-orange-50 px-3 py-2 shadow-2xs">
          <Flame className="h-4 w-4 text-orange-500" strokeWidth={2.5} />
          <span className="font-mono text-sm font-bold text-orange-700">
            {metrics.currentStreak}
          </span>
        </div>
      </header>

      {/* Interactive Duolingo-Inspired Mascot */}
      <section aria-label="Daily companion" className="mb-3.5">
        <PipMascot
          mood={motivation.mood}
          speechLine={motivation.mascotLine}
          streak={metrics.currentStreak}
          completionRate={todayRate}
        />
      </section>

      {/* Dynamic Greeting & Quote Banner + Daily Progress */}
      <section className="mb-5 rounded-3xl border border-stone-200/90 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
              <h2 className="text-sm font-bold text-slate-800">
                {motivation.bannerTitle}
              </h2>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              {motivation.bannerQuote}
            </p>
          </div>

          <span className="shrink-0 rounded-xl bg-teal-50 px-2.5 py-1 font-mono text-xs font-bold text-teal-800">
            {todayCompleted}/{todayTotal}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              todayRate === 100
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                : 'bg-teal-600'
            }`}
            style={{ width: `${todayRate}%` }}
          />
        </div>
      </section>

      {toastError && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {toastError}
        </div>
      )}

      {/* Tasks Header & Scope Switcher */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-extrabold tracking-tight text-slate-800">
            Your Tasks
          </h2>
          <span className="rounded-full bg-stone-200/70 px-2 py-0.5 text-[11px] font-bold text-slate-600">
            {visibleTasks.length}
          </span>
        </div>

        <div className="flex rounded-full border border-stone-200 bg-white p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setDateScope('today')}
            className={`rounded-full px-3 py-1 transition-colors ${
              dateScope === 'today'
                ? 'bg-slate-800 text-white'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDateScope('all')}
            className={`rounded-full px-3 py-1 transition-colors ${
              dateScope === 'all'
                ? 'bg-slate-800 text-white'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All Dates
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition-all active:scale-95 ${
                active
                  ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                  : 'border-stone-200 bg-white text-slate-600 hover:bg-stone-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Task List */}
      {visibleTasks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white/70 px-6 py-10 text-center">
          <p className="text-sm font-bold text-slate-700">
            {dateScope === 'today' && filter === 'all'
              ? 'No tasks planned for today yet'
              : 'No matching tasks here'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {filter !== 'all'
              ? 'Try switching filters or add a new task below.'
              : 'Tap the + button to add your first priority.'}
          </p>
          <button
            type="button"
            onClick={() => setSheetState({ open: true, task: null })}
            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add a Task
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {hasHighGroup && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 px-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span className="text-[11px] font-extrabold tracking-wider text-rose-600 uppercase">
                  Top Priority
                </span>
              </div>
              <div className="space-y-2.5">
                {highPriorityPending.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    todayKey={todayKey}
                    onToggle={handleToggleTask}
                    onEdit={(t) => setSheetState({ open: true, task: t })}
                  />
                ))}
              </div>
            </div>
          )}

          {otherVisibleTasks.length > 0 && (
            <div className="space-y-2.5">
              {hasHighGroup && (
                <div className="px-1 pt-1">
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Everything Else
                  </span>
                </div>
              )}
              {otherVisibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  todayKey={todayKey}
                  onToggle={handleToggleTask}
                  onEdit={(t) => setSheetState({ open: true, task: t })}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Add Button above BottomNav */}
      <button
        type="button"
        onClick={() => setSheetState({ open: true, task: null })}
        aria-label="Add new task"
        className="fixed right-4 bottom-22 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-[0_8px_24px_rgba(15,118,110,0.35)] transition-all hover:bg-teal-800 active:scale-90 sm:right-[calc(50%-204px)]"
      >
        <Plus className="h-6 w-6" strokeWidth={2.6} />
      </button>

      {sheetState.open && (
        <TaskSheet
          key={sheetState.task?.id ?? 'new-task'}
          task={sheetState.task}
          defaultDate={todayKey}
          onClose={() => setSheetState({ open: false, task: null })}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
