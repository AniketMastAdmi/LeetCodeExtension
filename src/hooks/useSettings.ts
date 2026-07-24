import { useState, useEffect } from 'react';
import { UserSettings } from '../types';
import { StorageService } from '../services/storage';

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    StorageService.getSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = await StorageService.saveSettings(newSettings);
    setSettings(updated);
    return updated;
  };

  return { settings, loading, updateSettings };
}
