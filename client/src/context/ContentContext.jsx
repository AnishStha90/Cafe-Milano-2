import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { publicService } from '../services/publicService';
import { DEFAULT_CONTENT } from '../config/defaultContent';

const ContentContext = createContext({ content: DEFAULT_CONTENT, loaded: false });

// Loads editable site copy from the API and merges it over safe defaults,
// so the public site keeps working if the API is unavailable.
export function ContentProvider({ children }) {
  const [state, setState] = useState({ content: DEFAULT_CONTENT, loaded: false });

  useEffect(() => {
    let alive = true;
    publicService
      .content()
      .then((remote) => {
        if (!alive) return;
        const merged = { ...DEFAULT_CONTENT };
        for (const [key, value] of Object.entries(remote || {})) {
          merged[key] = { ...(DEFAULT_CONTENT[key] || {}), ...value };
        }
        setState({ content: merged, loaded: true });
      })
      .catch(() => alive && setState((s) => ({ ...s, loaded: true })));
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export const useContent = (key) => {
  const { content } = useContext(ContentContext);
  return key ? content[key] || {} : content;
};
