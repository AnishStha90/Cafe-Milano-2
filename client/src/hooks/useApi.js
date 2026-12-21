import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiError } from '../services/api';

/**
 * Fetch helper with loading/error state and a reload function.
 * With `retryMs`, a failed request (for example while the database is down)
 * is retried quietly in the background until it succeeds.
 */
export function useApi(fn, deps = [], { retryMs = 0 } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);
  const timer = useRef(null);

  const load = useCallback(() => {
    let alive = true;
    clearTimeout(timer.current);
    setState((s) => ({ ...s, loading: true, error: null }));
    const attempt = () =>
      run()
        .then((data) => alive && setState({ data, loading: false, error: null }))
        .catch((err) => {
          if (!alive) return;
          setState({ data: null, loading: false, error: getApiError(err) });
          if (retryMs) timer.current = setTimeout(attempt, retryMs);
        });
    attempt();
    return () => {
      alive = false;
      clearTimeout(timer.current);
    };
  }, [run, retryMs]);

  useEffect(() => load(), [load]);
  return { ...state, reload: load };
}
