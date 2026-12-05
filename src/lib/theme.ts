import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'miiidev-theme';

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access restrictions.
  }
  return 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(resolveInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access restrictions.
    }
  }, [theme]);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme-switching', 'true');
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    requestAnimationFrame(() => {
      void root.offsetHeight;
      requestAnimationFrame(() => {
        root.removeAttribute('data-theme-switching');
      });
    });
  }, []);

  return { theme, toggle } as const;
}
