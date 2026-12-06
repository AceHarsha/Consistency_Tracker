'use client';

import { CalendarDays, Check, Pencil } from 'lucide-react';
import type { Task, TaskPriority } from '@/types/database';
import { formatFriendlyDate } from '@/lib/date-utils';

interface TaskItemProps {
  task: Task;
  todayKey: string;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  {
    label: string;
    bar: string;
    badge: string;
    checkboxRing: string;
    cardHighlight: string;
  }
> = {
  high: {
    label: 'High',
    bar: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200/80',
    checkboxRing: 'border-rose-400 hover:border-rose-500',
    cardHighlight:
      'border-rose-200/80 bg-gradient-to-r from-rose-50/45 via-white to-white',
  },
  medium: {
    label: 'Medium',
    bar: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-800 border-amber-200/80',
    checkboxRing: 'border-amber-400 hover:border-amber-500',
    cardHighlight: 'border-stone-200/90 bg-white',
  },
  low: {
    label: 'Low',
    bar: 'bg-teal-500',
    badge: 'bg-teal-50 text-teal-800 border-teal-200/80',
    checkboxRing: 'border-teal-400 hover:border-teal-500',
    cardHighlight: 'border-stone-200/90 bg-white',
  },
};

export function TaskItem({ task, todayKey, onToggle, onEdit }: TaskItemProps) {
  const style = PRIORITY_STYLES[task.priority];
  const isDifferentDay = task.due_date !== todayKey;

  return (
    <div
      className={`group relative flex items-start gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 ${
        task.is_completed
          ? 'border-stone-200/70 bg-stone-50/80 opacity-85'
          : style.cardHighlight
      }`}
    >
      {/* Priority left accent bar */}
      <span
        aria-hidden="true"
        className={`absolute top-2.5 bottom-2.5 left-1 w-1 rounded-full transition-opacity ${
          style.bar
        } ${task.is_completed ? 'opacity-35' : 'opacity-100'}`}
      />

      {/* Generous 44x44 touch target for one-tap completion */}
      <button
        type="button"
        onClick={() => onToggle(task)}
        aria-label={
          task.is_completed
            ? `Mark "${task.title}" incomplete`
            : `Mark "${task.title}" complete`
        }
        className="ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-90"
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-200 ${
            task.is_completed
              ? 'scale-105 border-teal-600 bg-teal-600 text-white shadow-xs'
              : `bg-white ${style.checkboxRing}`
          }`}
        >
          <Check
            className={`h-3.5 w-3.5 transition-all duration-200 ${
              task.is_completed ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
            strokeWidth={3}
          />
        </span>
      </button>

      {/* Task content — tapping opens edit sheet */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 py-1 text-left focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`task-title-strike text-[15px] leading-snug font-semibold text-slate-800 ${
              task.is_completed ? 'is-completed' : ''
            }`}
          >
            {task.title}
          </span>
        </div>

        {task.notes && (
          <p
            className={`mt-1 line-clamp-2 text-xs leading-relaxed transition-colors ${
              task.is_completed ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {task.notes}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold tracking-wide ${
              task.is_completed
                ? 'border-stone-200 bg-stone-100 text-slate-400'
                : style.badge
            }`}
          >
            {style.label}
          </span>

          {isDifferentDay && (
            <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-100/80 px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
              <CalendarDays className="h-3 w-3" />
              {formatFriendlyDate(task.due_date, todayKey)}
            </span>
          )}
        </div>
      </button>

      {/* Explicit edit touch button */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        aria-label={`Edit "${task.title}"`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-600 active:scale-95"
      >
        <Pencil className="h-4 w-4" />
      </button>
    </div>
  );
}
