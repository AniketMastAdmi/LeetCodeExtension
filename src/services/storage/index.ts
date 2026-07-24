import { UserSettings, StatsData, QueueItem, SyncedProblemRecord } from '../../types';

const DEFAULT_SETTINGS: UserSettings = {
  github: {
    username: '',
    repo: '',
    branch: 'main',
    token: '',
  },
  ai: {
    provider: 'gemini',
    apiKey: '',
    enabled: true,
  },
  autoSync: true,
  notifications: true,
  theme: 'system',
  repoFolder: 'LeetCode',
};

const DEFAULT_STATS: StatsData = {
  total: 0,
  easy: 0,
  medium: 0,
  hard: 0,
  languages: {},
};

export class StorageService {
  /**
   * Helper to check if chrome.storage API is available.
   */
  private static hasChromeStorage(): boolean {
    return (
      typeof chrome !== 'undefined' &&
      !!chrome.storage &&
      !!chrome.storage.sync &&
      !!chrome.storage.local
    );
  }

  /**
   * Get user configuration settings.
   */
  public static async getSettings(): Promise<UserSettings> {
    if (!this.hasChromeStorage()) {
      const local = localStorage.getItem('leetcode2github_settings');
      return local ? JSON.parse(local) : DEFAULT_SETTINGS;
    }

    return new Promise((resolve) => {
      chrome.storage.sync.get('settings', (result) => {
        if (chrome.runtime.lastError || !result.settings) {
          resolve(DEFAULT_SETTINGS);
        } else {
          resolve({
            ...DEFAULT_SETTINGS,
            ...result.settings,
            github: { ...DEFAULT_SETTINGS.github, ...(result.settings.github || {}) },
            ai: { ...DEFAULT_SETTINGS.ai, ...(result.settings.ai || {}) },
          });
        }
      });
    });
  }

  /**
   * Save user configuration settings.
   */
  public static async saveSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.getSettings();
    const updated: UserSettings = {
      ...current,
      ...settings,
      github: { ...current.github, ...(settings.github || {}) },
      ai: { ...current.ai, ...(settings.ai || {}) },
    };

    if (!this.hasChromeStorage()) {
      localStorage.setItem('leetcode2github_settings', JSON.stringify(updated));
      return updated;
    }

    return new Promise((resolve, reject) => {
      chrome.storage.sync.set({ settings: updated }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(updated);
        }
      });
    });
  }

  /**
   * Get sync stats data.
   */
  public static async getStats(): Promise<StatsData> {
    if (!this.hasChromeStorage()) {
      const local = localStorage.getItem('leetcode2github_stats');
      return local ? JSON.parse(local) : DEFAULT_STATS;
    }

    return new Promise((resolve) => {
      chrome.storage.sync.get('stats', (result) => {
        if (chrome.runtime.lastError || !result.stats) {
          resolve(DEFAULT_STATS);
        } else {
          resolve({ ...DEFAULT_STATS, ...result.stats });
        }
      });
    });
  }

  /**
   * Save stats data.
   */
  public static async saveStats(stats: StatsData): Promise<StatsData> {
    if (!this.hasChromeStorage()) {
      localStorage.setItem('leetcode2github_stats', JSON.stringify(stats));
      return stats;
    }

    return new Promise((resolve, reject) => {
      chrome.storage.sync.set({ stats }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(stats);
        }
      });
    });
  }

  /**
   * Get list of synced problem records.
   */
  public static async getHistory(): Promise<SyncedProblemRecord[]> {
    if (!this.hasChromeStorage()) {
      const local = localStorage.getItem('leetcode2github_history');
      return local ? JSON.parse(local) : [];
    }

    return new Promise((resolve) => {
      chrome.storage.local.get('history', (result) => {
        if (chrome.runtime.lastError || !result.history) {
          resolve([]);
        } else {
          resolve(result.history);
        }
      });
    });
  }

  /**
   * Add a problem record to history.
   */
  public static async recordSyncedProblem(record: SyncedProblemRecord): Promise<SyncedProblemRecord[]> {
    const history = await this.getHistory();
    const existingIndex = history.findIndex((h) => h.id === record.id && h.language === record.language);
    
    let updated: SyncedProblemRecord[];
    if (existingIndex >= 0) {
      updated = [...history];
      updated[existingIndex] = record;
    } else {
      updated = [record, ...history];
    }

    if (!this.hasChromeStorage()) {
      localStorage.setItem('leetcode2github_history', JSON.stringify(updated));
      return updated;
    }

    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ history: updated }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(updated);
        }
      });
    });
  }

  /**
   * Get offline pending submission queue.
   */
  public static async getQueue(): Promise<QueueItem[]> {
    if (!this.hasChromeStorage()) {
      const local = localStorage.getItem('leetcode2github_queue');
      return local ? JSON.parse(local) : [];
    }

    return new Promise((resolve) => {
      chrome.storage.local.get('queue', (result) => {
        if (chrome.runtime.lastError || !result.queue) {
          resolve([]);
        } else {
          resolve(result.queue);
        }
      });
    });
  }

  /**
   * Save queue items.
   */
  public static async saveQueue(queue: QueueItem[]): Promise<QueueItem[]> {
    if (!this.hasChromeStorage()) {
      localStorage.setItem('leetcode2github_queue', JSON.stringify(queue));
      return queue;
    }

    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ queue }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(queue);
        }
      });
    });
  }

  /**
   * Clear offline queue.
   */
  public static async clearQueue(): Promise<void> {
    await this.saveQueue([]);
  }
}
