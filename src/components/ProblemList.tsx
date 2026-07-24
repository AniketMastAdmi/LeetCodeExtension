import React, { useState } from 'react';
import { SyncedProblemRecord, Difficulty } from '../types';
import { DifficultyBadge, LanguageBadge } from './Badge';
import { Search, ExternalLink, Filter } from 'lucide-react';

interface ProblemListProps {
  history: SyncedProblemRecord[];
}

export const ProblemList: React.FC<ProblemListProps> = ({ history }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [languageFilter, setLanguageFilter] = useState<string>('All');

  const availableLanguages = Array.from(new Set(history.map((h) => h.language)));

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.includes(searchQuery);

    const matchesDifficulty =
      difficultyFilter === 'All' || item.difficulty === difficultyFilter;

    const matchesLanguage =
      languageFilter === 'All' || item.language === languageFilter;

    return matchesSearch && matchesDifficulty && matchesLanguage;
  });

  return (
    <div className="space-y-3">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-2">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search problems by title or #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="text-xs py-1 px-2 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="text-xs py-1 px-2 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="All">All Languages</option>
            {availableLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Problems List */}
      <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {filteredHistory.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 dark:text-zinc-500 glass-panel">
            No synced problems found.
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div
              key={`${item.id}_${item.language}_${item.syncedAt}`}
              className="p-2.5 glass-panel flex items-center justify-between hover:bg-slate-100/50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">
                    #{item.id}
                  </span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-slate-800 dark:text-zinc-200 hover:text-amber-500 dark:hover:text-amber-400 transition-colors flex items-center gap-1"
                  >
                    {item.title}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <DifficultyBadge difficulty={item.difficulty as Difficulty} />
                  <LanguageBadge language={item.language} />
                </div>
              </div>

              {item.githubUrl && (
                <a
                  href={item.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="View on GitHub"
                  className="p-1.5 text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
