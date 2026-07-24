import React, { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  Github,
  Bot,
  Sliders,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Save,
  FolderGit2,
} from 'lucide-react';

export const OptionsApp: React.FC = () => {
  const { settings, loading, updateSettings } = useSettings();

  const [formData, setFormData] = useState({
    username: '',
    repo: '',
    branch: 'main',
    token: '',
    aiProvider: 'gemini' as 'openai' | 'gemini',
    aiApiKey: '',
    aiEnabled: true,
    autoSync: true,
    notifications: true,
    repoFolder: 'LeetCode',
  });

  const [showToken, setShowToken] = useState(false);
  const [showAiKey, setShowAiKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(
    null
  );
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        username: settings.github.username || '',
        repo: settings.github.repo || '',
        branch: settings.github.branch || 'main',
        token: settings.github.token || '',
        aiProvider: settings.ai.provider || 'gemini',
        aiApiKey: settings.ai.apiKey || '',
        aiEnabled: settings.ai.enabled ?? true,
        autoSync: settings.autoSync ?? true,
        notifications: settings.notifications ?? true,
        repoFolder: settings.repoFolder || 'LeetCode',
      });
    }
  }, [settings]);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    chrome.runtime.sendMessage(
      {
        type: 'TEST_GITHUB_CONNECTION',
        payload: {
          username: formData.username,
          repo: formData.repo,
          branch: formData.branch,
          token: formData.token,
        },
      },
      (res) => {
        setTesting(false);
        setTestResult(res);
      }
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    await updateSettings({
      github: {
        username: formData.username.trim(),
        repo: formData.repo.trim(),
        branch: formData.branch.trim() || 'main',
        token: formData.token.trim(),
      },
      ai: {
        provider: formData.aiProvider,
        apiKey: formData.aiApiKey.trim(),
        enabled: formData.aiEnabled,
      },
      autoSync: formData.autoSync,
      notifications: formData.notifications,
      repoFolder: formData.repoFolder.trim() || 'LeetCode',
    });

    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 p-6 md:p-12 flex justify-center">
      <div className="max-w-3xl w-full space-y-8">
        {/* Title Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
              L2G
            </div>
            <div>
              <h1 className="text-xl font-bold">LeetCode2GitHub Options</h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Configure your GitHub authentication, AI explanation generator, and extension preferences.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>Settings saved securely using chrome.storage.sync!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          {/* GitHub Settings Card */}
          <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-zinc-800 pb-3">
              <Github className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold">GitHub Authentication</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  GitHub Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. octocat"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  Repository Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LeetCode-Solutions"
                  value={formData.repo}
                  onChange={(e) => setFormData({ ...formData, repo: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  Target Branch
                </label>
                <input
                  type="text"
                  required
                  placeholder="main"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  Root Directory Folder Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="LeetCode"
                  value={formData.repoFolder}
                  onChange={(e) => setFormData({ ...formData, repoFolder: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                GitHub Personal Access Token (PAT)
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  required
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={formData.token}
                  onChange={(e) => setFormData({ ...formData, token: e.target.value })}
                  className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                Token requires <code className="bg-slate-100 dark:bg-zinc-800 px-1 py-0.5 rounded">repo</code> scope permissions.
              </p>
            </div>

            {/* Test Connection Button */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || !formData.token}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <FolderGit2 className="w-4 h-4 text-amber-500" />
                <span>{testing ? 'Testing connection...' : 'Test GitHub API Connection'}</span>
              </button>

              {testResult && (
                <div
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    testResult.success ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          </div>

          {/* AI Features Settings Card */}
          <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-amber-500" />
                <h2 className="text-base font-bold">AI Explanation & Complexity Generator</h2>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.aiEnabled}
                  onChange={(e) => setFormData({ ...formData, aiEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                <span className="ml-2 text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Enable AI
                </span>
              </label>
            </div>

            {formData.aiEnabled && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                    AI Provider
                  </label>
                  <select
                    value={formData.aiProvider}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        aiProvider: e.target.value as 'openai' | 'gemini',
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none"
                  >
                    <option value="gemini">Google Gemini API (Recommended)</option>
                    <option value="openai">OpenAI API (gpt-4o-mini)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                    {formData.aiProvider === 'gemini' ? 'Gemini API Key' : 'OpenAI API Key'}
                  </label>
                  <div className="relative">
                    <input
                      type={showAiKey ? 'text' : 'password'}
                      placeholder={
                        formData.aiProvider === 'gemini' ? 'AIzaSy...' : 'sk-proj-...'
                      }
                      value={formData.aiApiKey}
                      onChange={(e) => setFormData({ ...formData, aiApiKey: e.target.value })}
                      className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50 outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAiKey(!showAiKey)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                    >
                      {showAiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                    If key is omitted, standard default approach templates will be generated without error.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Preferences Card */}
          <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-zinc-800 pb-3">
              <Sliders className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold">Preferences</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold block">Automatic Sync</span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Automatically push solution upon receiving &quot;Accepted&quot; verdict on LeetCode.
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoSync}
                    onChange={(e) => setFormData({ ...formData, autoSync: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-zinc-800 pt-4">
                <div>
                  <span className="text-sm font-semibold block">Desktop Notifications</span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Display Chrome system notification on sync success or error.
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.notifications}
                    onChange={(e) => setFormData({ ...formData, notifications: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
