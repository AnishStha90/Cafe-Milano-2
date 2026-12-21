import { useCallback, useEffect, useState } from 'react';
import { getApiError } from '../services/api';

/** Fetch helper with loading/error state and a reload function. */
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const load = useCallback(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    run()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err) => alive && setState({ data: null, loading: false, error: getApiError(err) }));
    return () => {
      alive = false;
    };
  }, [run]);

  useEffect(() => load(), [load]);
  return { ...state, reload: load };
}
