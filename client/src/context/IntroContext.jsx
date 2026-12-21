import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { EDIT_MODE } from '../utils/editMode';

// Tracks whether the preloader has finished, so the hero can start its
// entrance sequence at the right moment. `doneRef` is read inside WebGL frames.
const IntroContext = createContext(null);

export function IntroProvider({ children }) {
  const firstVisit = typeof window !== 'undefined' && !EDIT_MODE && !sessionStorage.getItem('cm-intro');
  const [done, setDone] = useState(!firstVisit);
  const doneRef = useRef(!firstVisit);
  const finish = useCallback(() => {
    doneRef.current = true;
    setDone(true);
    try {
      sessionStorage.setItem('cm-intro', '1');
    } catch {
      /* private mode */
    }
  }, []);
  const value = useMemo(() => ({ done, doneRef, finish, showPreloader: firstVisit }), [done, finish, firstVisit]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
