import React, { useEffect, useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useStats } from '../hooks/useStats';
import { ThemeToggle } from '../components/ThemeToggle';
import { StatsOverview } from '../components/StatsOverview';
import { ProblemList } from '../components/ProblemList';
import { DifficultyBadge } from '../components/Badge';
import {
  Github,
  Settings,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Upload,
} from 'lucide-react';
import { Difficulty } from '../types';
import { StorageService } from '../services/storage';

export const PopupApp: React.FC = () => {
  const { settings, loading: settingsLoading } = useSettings();
  const { stats, history, refreshStats } = useStats();

  const [queueCount, setQueueCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchSyncStatus = async () => {
    const queue = await StorageService.getQueue();
    setQueueCount(queue.length);
  };

  useEffect(() => {
    fetchSyncStatus();
  }, []);

  const handleSyncAll = () => {
    setSyncing(true);
    setStatusMessage('Syncing pending queue...');

    chrome.runtime.sendMessage({ type: 'RETRY_QUEUE' }, async (response) => {
      setSyncing(false);
      if (response && response.processed > 0) {
        setStatusMessage(`Successfully synced ${response.processed} problem(s)!`);
      } else if (response && response.failed > 0) {
        setStatusMessage(`Failed to sync ${response.failed} item(s). Check Settings.`);
      } else {
        setStatusMessage('No pending items to sync.');
      }
      await refreshStats();
      await fetchSyncStatus();
    });
  };

  const handleExportData = async () => {
    const exportPayload = {
      settings,
      stats,
      history,
      exportedAt: new Date().toISOString(),
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `leetcode2github_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.stats) await StorageService.saveStats(parsed.stats);
          if (parsed.settings) await StorageService.saveSettings(parsed.settings);
          setStatusMessage('Imported backup data successfully!');
          await refreshStats();
        } catch {
          setStatusMessage('Failed to parse backup JSON.');
        }
      };
    }
  };

  const openOptions = () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('src/options/index.html'));
    }
  };

  if (settingsLoading) {
    return (
      <div className="w-80 p-6 flex items-center justify-center text-xs text-slate-500">
        Loading LeetCode2GitHub...
      </div>
    );
  }

  const isConnected = !!(
    settings?.github.token &&
    settings?.github.username &&
    settings?.github.repo
  );

  const repoUrl = isConnected
    ? `https://github.com/${settings?.github.username}/${settings?.github.repo}`
    : null;

  return (
    <div className="w-96 p-4 space-y-4 text-slate-800 dark:text-zinc-100 bg-slate-50 dark:bg-zinc-950 min-h-[520px] flex flex-col justify-between">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold text-base shadow-sm">
              L2G
            </div>
            <div>
              <h1 className="text-sm font-bold leading-none">LeetCode2GitHub</h1>
              <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                v1.0.0 • Manifest V3
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              onClick={openOptions}
              title="Open Options"
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* GitHub Connection Badge */}
        <div className="p-3 glass-panel flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Github className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
            <div className="text-xs">
              <span className="font-semibold block">
                {isConnected ? `${settings?.github.username}/${settings?.github.repo}` : 'Not Connected'}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                Branch: {settings?.github.branch || 'main'}
              </span>
            </div>
          </div>

          {isConnected ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Open GitHub Repository"
                  className="p-1.5 text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : (
            <button
              onClick={openOptions}
              className="px-2.5 py-1 text-xs rounded-md bg-amber-500 hover:bg-amber-600 text-white font-medium transition-colors"
            >
              Configure
            </button>
          )}
        </div>

        {/* Status Alert Banner if Queue or Notification */}
        {queueCount > 0 && (
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
              <span>{queueCount} submission(s) pending in offline queue.</span>
            </div>
            <button
              onClick={handleSyncAll}
              disabled={syncing}
              className="px-2 py-0.5 rounded bg-amber-500 text-white font-semibold text-[10px] hover:bg-amber-600 transition-colors"
            >
              Retry Now
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="p-2 rounded-md bg-slate-100 dark:bg-zinc-800 text-[11px] text-slate-600 dark:text-zinc-300 text-center font-medium">
            {statusMessage}
          </div>
        )}

        {/* Stats Overview */}
        <StatsOverview stats={stats} />

        {/* Last Synced Problem */}
        {stats.lastSyncedProblem && (
          <div className="p-2.5 glass-panel flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-zinc-400 font-medium">
                <Clock className="w-3 h-3 text-amber-500" />
                <span>Last Synced Problem</span>
              </div>
              <a
                href={stats.lastSyncedProblem.url}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-slate-800 dark:text-zinc-100 hover:text-amber-500 transition-colors"
              >
                #{stats.lastSyncedProblem.id}. {stats.lastSyncedProblem.title}
              </a>
            </div>
            <DifficultyBadge difficulty={stats.lastSyncedProblem.difficulty as Difficulty} />
          </div>
        )}

        {/* Synced Problems List with Search/Filter */}
        <div className="space-y-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Synced Problems ({history.length})
          </h2>
          <ProblemList history={history} />
        </div>
      </div>

      {/* Footer Controls */}
      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2">
        <button
          onClick={handleSyncAll}
          disabled={syncing}
          className="flex-1 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing...' : 'Sync All / Retry'}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={handleExportData}
            title="Export Extension Backup JSON"
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <label
            title="Import Extension Backup JSON"
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
};
