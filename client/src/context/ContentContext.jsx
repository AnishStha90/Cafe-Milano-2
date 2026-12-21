import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { publicService } from '../services/publicService';
import { EDIT_MODE } from '../utils/editMode';

const ContentContext = createContext({ content: null, status: 'loading' });

const RETRY_MS = 15000;

// Loads all editable website copy from the API (MongoDB). There is no
// hardcoded fallback: while loading, or when the API or database is down,
// components render skeletons instead of possibly-wrong text. On failure it
// retries in the background, so the page fills in once the database is back.
export function ContentProvider({ children }) {
  const [state, setState] = useState({ content: null, status: 'loading' });

  useEffect(() => {
    let alive = true;
    let timer;
    const load = () => {
      publicService
        .content()
        .then((content) => alive && setState({ content: content || {}, status: 'ready' }))
        .catch((err) => {
          if (!alive) return;
          // Helps local setup: shows why the site is showing skeletons.
          console.warn('[Cafe Milano] Could not load website content:', err?.response?.status || err?.code || '', err?.response?.data?.message || err?.message || '', '— check that the API is running and /api/health answers.');
          setState((s) => (s.content ? s : { content: null, status: 'error' }));
          timer = setTimeout(load, RETRY_MS);
        });
    };
    load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  // Admin live preview: unsaved drafts from the editor are shown on top of the saved content.
  const [drafts, setDrafts] = useState({});
  useEffect(() => {
    if (!EDIT_MODE) return undefined;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.source !== 'cm-admin') return;
      if (e.data.type === 'draft' && typeof e.data.key === 'string' && e.data.data && typeof e.data.data === 'object') {
        setDrafts((d) => ({ ...d, [e.data.key]: e.data.data }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const value = useMemo(
    () => (state.content && Object.keys(drafts).length ? { ...state, content: { ...state.content, ...drafts } } : state),
    [state, drafts]
  );
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** Returns the content block for `key`, or null while it is unavailable. */
export const useContent = (key) => {
  const { content } = useContext(ContentContext);
  if (!content) return null;
  return content[key] || null;
};

export const useContentStatus = () => useContext(ContentContext).status;

/** Helper for lists: array value, or null while content is unavailable. */
export const listOf = (block, field) => (block && Array.isArray(block[field]) ? block[field] : null);

/** Every content block (used by the admin live preview to map clicks to fields). */
export const useAllContent = () => useContext(ContentContext).content;
