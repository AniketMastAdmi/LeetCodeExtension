import { useState, useEffect } from 'react';
import { StatsData, SyncedProblemRecord } from '../types';
import { StorageService } from '../services/storage';

export function useStats() {
  const [stats, setStats] = useState<StatsData>({
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    languages: {},
  });
  const [history, setHistory] = useState<SyncedProblemRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshStats = async () => {
    const s = await StorageService.getStats();
    const h = await StorageService.getHistory();
    setStats(s);
    setHistory(h);
    setLoading(false);
  };

  useEffect(() => {
    refreshStats();
  }, []);

  return { stats, history, loading, refreshStats };
}
