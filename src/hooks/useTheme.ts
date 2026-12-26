import { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';
import { getStoredTheme, saveStoredTheme } from '../utils/storage';

export function useTheme() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getStoredTheme());

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark = themeMode === 'dark' || (themeMode === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', isDark ? '#0f1c14' : '#1f6b3a');
      }
    };

    applyTheme();
    saveStoredTheme(themeMode);

    if (themeMode === 'system') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
  }, [themeMode]);

  const cycleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
  };

  return { themeMode, setThemeMode, cycleTheme };
}
