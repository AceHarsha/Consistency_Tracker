import type { Task, TaskPriority } from '@/types/database';
import { addDays, getStartOfWeekMonday, toLocalDateKey } from './date-utils';

export interface WeeklyDayPoint {
  dateKey: string;
  day: string;
  completed: number;
  pending: number;
  total: number;
}

export interface MonthlyHeatmapCell {
  dateKey: string;
  dayNumber: number;
  completed: number;
  total: number;
  ratio: number; // 0..1
  isToday: boolean;
  isFuture: boolean;
}

export interface PriorityBreakdown {
  priority: TaskPriority;
  label: string;
  completed: number;
  total: number;
  color: string;
}

export interface ConsistencyMetrics {
  currentStreak: number;
  longestStreak: number;
  averageDailyCompletionRate: number;
  totalTasksCompleted: number;
  yesterdayMissedStreak: boolean;
  weeklyData: WeeklyDayPoint[];
  monthlyCells: MonthlyHeatmapCell[];
  monthlyLeadingEmpty: number;
  monthLabel: string;
  monthlyCompleted: number;
  monthlyTotal: number;
  monthlyCompletionPct: number;
  priorityBreakdown: PriorityBreakdown[];
}

export function computeConsistencyMetrics(
  tasks: Task[],
  now: Date = new Date()
): ConsistencyMetrics {
  const todayKey = toLocalDateKey(now);
  const yesterdayKey = addDays(todayKey, -1);

  const byDate = new Map<string, { total: number; completed: number }>();

  let totalTasksCompleted = 0;
  const priorityCounts: Record<TaskPriority, { completed: number; total: number }> = {
    high: { completed: 0, total: 0 },
    medium: { completed: 0, total: 0 },
    low: { completed: 0, total: 0 },
  };

  for (const task of tasks) {
    const entry = byDate.get(task.due_date) ?? { total: 0, completed: 0 };
    entry.total += 1;
    if (task.is_completed) {
      entry.completed += 1;
      totalTasksCompleted += 1;
    }
    byDate.set(task.due_date, entry);

    priorityCounts[task.priority].total += 1;
    if (task.is_completed) {
      priorityCounts[task.priority].completed += 1;
    }
  }

  // Active streak: consecutive days with at least 1 completed task
  const completedDates = new Set<string>();
  for (const [dateKey, stats] of byDate.entries()) {
    if (stats.completed > 0) {
      completedDates.add(dateKey);
    }
  }

  let currentStreak = 0;
  let cursor = completedDates.has(todayKey)
    ? todayKey
    : completedDates.has(yesterdayKey)
      ? yesterdayKey
      : null;

  while (cursor && completedDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest streak across all recorded completed dates
  const sortedCompletedDates = Array.from(completedDates).sort();
  let longestStreak = 0;
  let run = 0;
  let prevDate: string | null = null;
  for (const d of sortedCompletedDates) {
    if (prevDate && addDays(prevDate, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = d;
  }

  // Yesterday's streak missed? True if user had tasks yesterday and completed 0,
  // OR has prior completed history before yesterday and completed 0 yesterday.
  const yesterdayStats = byDate.get(yesterdayKey);
  const hasPriorHistory = sortedCompletedDates.some((d) => d < yesterdayKey);
  const yesterdayMissedStreak = Boolean(
    (yesterdayStats && yesterdayStats.total > 0 && yesterdayStats.completed === 0) ||
      (hasPriorHistory && !completedDates.has(yesterdayKey))
  );

  // Average daily completion rate over days with scheduled tasks up to today
  let daysWithTasks = 0;
  let sumDailyRates = 0;
  for (const [dateKey, stats] of byDate.entries()) {
    if (dateKey <= todayKey && stats.total > 0) {
      daysWithTasks += 1;
      sumDailyRates += stats.completed / stats.total;
    }
  }
  const averageDailyCompletionRate =
    daysWithTasks > 0 ? Math.round((sumDailyRates / daysWithTasks) * 100) : 0;

  // Current week (Mon-Sun)
  const monday = getStartOfWeekMonday(now);
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyData: WeeklyDayPoint[] = dayNames.map((day, idx) => {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const dateKey = toLocalDateKey(dt);
    const stats = byDate.get(dateKey) ?? { total: 0, completed: 0 };
    return {
      dateKey,
      day,
      completed: stats.completed,
      pending: Math.max(0, stats.total - stats.completed),
      total: stats.total,
    };
  });

  // Current month GitHub-style heatmap calendar
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mondayFirstOffset = (firstDayOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6
  const monthLabel = firstDayOfMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  let monthlyCompleted = 0;
  let monthlyTotal = 0;
  const monthlyCells: MonthlyHeatmapCell[] = [];

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
    const dt = new Date(year, month, dayNum);
    const dateKey = toLocalDateKey(dt);
    const stats = byDate.get(dateKey) ?? { total: 0, completed: 0 };
    monthlyCompleted += stats.completed;
    monthlyTotal += stats.total;

    monthlyCells.push({
      dateKey,
      dayNumber: dayNum,
      completed: stats.completed,
      total: stats.total,
      ratio: stats.total > 0 ? stats.completed / stats.total : 0,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    });
  }

  const monthlyCompletionPct =
    monthlyTotal > 0 ? Math.round((monthlyCompleted / monthlyTotal) * 100) : 0;

  const priorityBreakdown: PriorityBreakdown[] = [
    {
      priority: 'high',
      label: 'High',
      completed: priorityCounts.high.completed,
      total: priorityCounts.high.total,
      color: '#EF4444',
    },
    {
      priority: 'medium',
      label: 'Medium',
      completed: priorityCounts.medium.completed,
      total: priorityCounts.medium.total,
      color: '#F59E0B',
    },
    {
      priority: 'low',
      label: 'Low',
      completed: priorityCounts.low.completed,
      total: priorityCounts.low.total,
      color: '#0D9488',
    },
  ];

  return {
    currentStreak,
    longestStreak,
    averageDailyCompletionRate,
    totalTasksCompleted,
    yesterdayMissedStreak,
    weeklyData,
    monthlyCells,
    monthlyLeadingEmpty: mondayFirstOffset,
    monthLabel,
    monthlyCompleted,
    monthlyTotal,
    monthlyCompletionPct,
    priorityBreakdown,
  };
}
