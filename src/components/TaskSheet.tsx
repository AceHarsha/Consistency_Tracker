'use client';

import { useState } from 'react';
import { Calendar, Flag, Loader2, Trash2, X } from 'lucide-react';
import type { Task, TaskPriority } from '@/types/database';
import { toLocalDateKey } from '@/lib/date-utils';

export interface TaskFormValues {
  title: string;
  notes: string;
  due_date: string;
  priority: TaskPriority;
}

interface TaskSheetProps {
  task: Task | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (values: TaskFormValues, existingId?: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

const PRIORITY_OPTIONS: {
  value: TaskPriority;
  label: string;
  activeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'high',
    label: 'High',
    activeClass: 'border-rose-400 bg-rose-50 text-rose-700 ring-2 ring-rose-200',
    dotClass: 'bg-rose-500',
  },
  {
    value: 'medium',
    label: 'Medium',
    activeClass: 'border-amber-400 bg-amber-50 text-amber-800 ring-2 ring-amber-200',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'low',
    label: 'Low',
    activeClass: 'border-teal-500 bg-teal-50 text-teal-800 ring-2 ring-teal-200',
    dotClass: 'bg-teal-600',
  },
];

export function TaskSheet({
  task,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}: TaskSheetProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [dueDate, setDueDate] = useState(
    task?.due_date ?? defaultDate ?? toLocalDateKey()
  );
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? 'medium'
  );
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(task);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSave(
        {
          title: trimmedTitle,
          notes: notes.trim(),
          due_date: dueDate || toLocalDateKey(),
          priority,
        },
        task?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save task.');
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(task.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete task.');
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit task' : 'Add task'}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-up w-full max-w-[440px] rounded-t-3xl bg-white px-5 pt-3 pb-7 shadow-2xl">
        {/* Handle bar */}
        <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-stone-200" />

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-slate-800">
            {isEditing ? 'Edit Task' : 'New Daily Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-slate-500 transition-colors hover:bg-stone-200 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              Title
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Read 15 pages, 20-min walk..."
              className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] px-4 py-3.5 text-[15px] font-medium text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div>
            <label
              htmlFor="task-notes"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              Short Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="task-notes"
              rows={2}
              maxLength={280}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any quick context or reminder..."
              className="w-full resize-none rounded-2xl border border-stone-200 bg-[#F8F7F4] px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <Flag className="h-3.5 w-3.5" />
                Priority
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITY_OPTIONS.map((opt) => {
                  const selected = priority === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPriority(opt.value)}
                      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-all active:scale-95 ${
                        selected
                          ? opt.activeClass
                          : 'border-stone-200 bg-[#F8F7F4] text-slate-600 hover:bg-stone-100'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`}
                      />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase"
              >
                <Calendar className="h-3.5 w-3.5" />
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-[#F8F7F4] px-4 py-3 text-sm font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            {isEditing && onDelete && (
              <button
                type="button"
                disabled={deleting || submitting}
                onClick={handleDelete}
                aria-label="Delete task"
                className="flex min-h-[50px] items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-4 text-rose-600 transition-colors hover:bg-rose-100 active:scale-95 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Trash2 className="h-5 w-5" />
                )}
              </button>
            )}

            <button
              type="submit"
              disabled={submitting || deleting}
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 text-[15px] font-bold text-white shadow-sm transition-all hover:bg-teal-800 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
