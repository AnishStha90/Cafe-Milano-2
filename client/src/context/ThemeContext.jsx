import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { THEME_KEY, applyTheme, readThemePref, resolveTheme } from '../utils/theme';

const ThemeContext = createContext({ pref: 'system', theme: 'light', setPref: () => {} });

export function ThemeProvider({ children }) {
  const [pref, setPrefState] = useState(readThemePref);
  const [systemTick, setSystemTick] = useState(0);
  const { pathname } = useLocation();

  // Follow the operating system while the preference is "system".
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = () => setSystemTick((t) => t + 1);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const theme = useMemo(() => resolveTheme(pref), [pref, systemTick]);

  useEffect(() => {
    applyTheme(theme, pathname);
  }, [theme, pathname]);

  const setPref = useCallback((next) => {
    setPrefState(next);
    try {
      if (next === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
  }, []);

  const value = useMemo(() => ({ pref, theme, setPref }), [pref, theme, setPref]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** { pref: 'light'|'dark'|'system', theme: 'light'|'dark', setPref } */
export function useTheme() {
  return useContext(ThemeContext);
}

/** Fixed theme for trees outside the router, such as the dev-only render studio. */
export function StaticTheme({ theme, children }) {
  const value = useMemo(() => ({ pref: theme, theme, setPref: () => {} }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
