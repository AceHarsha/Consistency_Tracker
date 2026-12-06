'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Flame, Target } from 'lucide-react';
import type { Task } from '@/types/database';
import {
  computeConsistencyMetrics,
  type MonthlyHeatmapCell,
} from '@/lib/analytics-utils';

interface AnalyticsDashboardProps {
  tasks: Task[];
}

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function getHeatmapTileStyle(cell: MonthlyHeatmapCell): string {
  if (cell.isFuture && cell.total === 0) {
    return 'bg-stone-100/60 text-slate-300 border-transparent';
  }
  if (cell.total === 0 || cell.completed === 0) {
    return 'bg-stone-100 text-slate-400 border-stone-200/60';
  }
  if (cell.ratio >= 1) {
    return 'bg-teal-700 text-white border-teal-800';
  }
  if (cell.ratio >= 0.7) {
    return 'bg-teal-500 text-white border-teal-600';
  }
  if (cell.ratio >= 0.4) {
    return 'bg-teal-300 text-teal-950 border-teal-400/70';
  }
  return 'bg-teal-100 text-teal-900 border-teal-200';
}

export function AnalyticsDashboard({ tasks }: AnalyticsDashboardProps) {
  const mounted = useIsMounted();
  const [selectedCell, setSelectedCell] = useState<MonthlyHeatmapCell | null>(
    null
  );

  const metrics = useMemo(() => computeConsistencyMetrics(tasks), [tasks]);

  const statCards = [
    {
      label: 'Current Streak',
      value: `${metrics.currentStreak}d`,
      icon: Flame,
      iconBg: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'Longest Streak',
      value: `${metrics.longestStreak}d`,
      icon: Award,
      iconBg: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Avg Daily Rate',
      value: `${metrics.averageDailyCompletionRate}%`,
      icon: Target,
      iconBg: 'bg-teal-100 text-teal-700',
    },
    {
      label: 'Tasks Done',
      value: String(metrics.totalTasksCompleted),
      icon: CheckCircle2,
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
  ];

  return (
    <div className="px-4 pt-5 pb-28">
      <header className="mb-5">
        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
          Consistency Insights
        </p>
        <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-800">
          Your Progress
        </h1>
      </header>

      {/* Top Streak & Consistency KPI Grid */}
      <section
        aria-label="Consistency metrics"
        className="mb-5 grid grid-cols-2 gap-3"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-stone-200/90 bg-white p-4 shadow-[0_3px_14px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {card.label}
                </span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.4} />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold tracking-tight text-slate-800">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Weekly Report Bar Chart (Mon - Sun) */}
      <section className="mb-5 rounded-3xl border border-stone-200/90 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">
              Weekly Report
            </h2>
            <p className="text-xs text-slate-400">
              Completed vs. total tasks (Mon–Sun)
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" />
              Done
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
              Total
            </span>
          </div>
        </div>

        <div className="h-52 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.weeklyData}
                margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                barGap={3}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E7E5E0"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: '#F8F7F4' }}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E7E5E0',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Total"
                  fill="#CBD5E1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={16}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#0D9488"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-2xl bg-stone-100" />
          )}
        </div>
      </section>

      {/* Monthly Consistency Heatmap Calendar */}
      <section className="mb-5 rounded-3xl border border-stone-200/90 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">
              {metrics.monthLabel}
            </h2>
            <p className="text-xs text-slate-400">
              {metrics.monthlyCompleted} of {metrics.monthlyTotal} tasks completed (
              {metrics.monthlyCompletionPct}%)
            </p>
          </div>
          <span className="rounded-xl bg-teal-50 px-2.5 py-1 font-mono text-xs font-bold text-teal-800">
            {metrics.monthlyCompletionPct}%
          </span>
        </div>

        {/* Day-of-week header */}
        <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 uppercase">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
            <span key={idx}>{d}</span>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: metrics.monthlyLeadingEmpty }).map((_, idx) => (
            <div key={`empty-${idx}`} className="aspect-square" />
          ))}

          {metrics.monthlyCells.map((cell) => {
            const isSelected = selectedCell?.dateKey === cell.dateKey;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedCell(cell)}
                aria-label={`${cell.dateKey}: ${cell.completed} of ${cell.total} tasks`}
                className={`flex aspect-square items-center justify-center rounded-xl border text-[11px] font-bold transition-transform active:scale-90 ${getHeatmapTileStyle(
                  cell
                )} ${cell.isToday ? 'ring-2 ring-orange-400 ring-offset-1' : ''} ${
                  isSelected ? 'scale-105 ring-2 ring-slate-800' : ''
                }`}
              >
                {cell.dayNumber}
              </button>
            );
          })}
        </div>

        {/* Legend + Selected Day Readout */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
          <p className="text-xs font-medium text-slate-500">
            {selectedCell ? (
              <>
                <span className="font-bold text-slate-700">
                  {selectedCell.dateKey}:
                </span>{' '}
                {selectedCell.completed}/{selectedCell.total} completed
              </>
            ) : (
              'Tap any day to view details'
            )}
          </p>

          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
            <span>Less</span>
            <span className="h-3 w-3 rounded-sm bg-stone-100" />
            <span className="h-3 w-3 rounded-sm bg-teal-100" />
            <span className="h-3 w-3 rounded-sm bg-teal-300" />
            <span className="h-3 w-3 rounded-sm bg-teal-500" />
            <span className="h-3 w-3 rounded-sm bg-teal-700" />
            <span>More</span>
          </div>
        </div>
      </section>

      {/* Priority Breakdown */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
        <h2 className="text-base font-extrabold text-slate-800">
          Completed by Priority
        </h2>
        <p className="mb-3.5 text-xs text-slate-400">
          How your finished tasks distribute across priority levels
        </p>

        <div className="space-y-3">
          {metrics.priorityBreakdown.map((item) => {
            const pct =
              item.total > 0
                ? Math.round((item.completed / item.total) * 100)
                : 0;
            return (
              <div key={item.priority}>
                <div className="mb-1 flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label} Priority
                  </span>
                  <span className="font-mono text-slate-500">
                    {item.completed}/{item.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
