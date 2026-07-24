import { useEffect, useState } from 'react';
import { StorageService } from '../services/storage';

export function useTheme() {
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    StorageService.getSettings().then((s) => {
      setThemeState(s.theme || 'system');
      applyTheme(s.theme || 'system');
    });
  }, []);

  const applyTheme = (t: 'light' | 'dark' | 'system') => {
    const root = document.documentElement;
    const isDark =
      t === 'dark' ||
      (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const setTheme = async (newTheme: 'light' | 'dark' | 'system') => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    await StorageService.saveSettings({ theme: newTheme });
  };

  return { theme, setTheme };
}
