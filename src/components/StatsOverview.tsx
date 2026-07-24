import React from 'react';
import { StatsData } from '../types';
import { CheckCircle2, Code2, Flame, Trophy } from 'lucide-react';

interface StatsOverviewProps {
  stats: StatsData;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats }) => {
  const languageList = Object.entries(stats.languages || {});

  return (
    <div className="space-y-4">
      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-2">
        <div className="p-3 glass-panel text-center flex flex-col items-center justify-center">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>Total</span>
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-zinc-100">{stats.total}</span>
        </div>

        <div className="p-3 glass-panel text-center flex flex-col items-center justify-center border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Easy</span>
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-zinc-100">{stats.easy}</span>
        </div>

        <div className="p-3 glass-panel text-center flex flex-col items-center justify-center border-l-4 border-l-amber-500">
          <div className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">
            <Flame className="w-3.5 h-3.5" />
            <span>Med</span>
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-zinc-100">{stats.medium}</span>
        </div>

        <div className="p-3 glass-panel text-center flex flex-col items-center justify-center border-l-4 border-l-rose-500">
          <div className="flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 mb-1">
            <Code2 className="w-3.5 h-3.5" />
            <span>Hard</span>
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-zinc-100">{stats.hard}</span>
        </div>
      </div>

      {/* Languages Breakdown */}
      {languageList.length > 0 && (
        <div className="p-3 glass-panel space-y-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            Languages Breakdown
          </span>
          <div className="flex flex-wrap gap-2">
            {languageList.map(([lang, count]) => (
              <div
                key={lang}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800/80 text-xs font-medium text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700"
              >
                <span>{lang}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
