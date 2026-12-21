import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/adminService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    authService
      .me()
      .then((r) => {
        setAdmin(r.admin);
        setStatus('authenticated');
      })
      .catch(() => setStatus('anonymous'));
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await authService.login(email, password);
    setAdmin(r.admin);
    setStatus('authenticated');
    return r.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setAdmin(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(() => ({ admin, status, login, logout, setStatus }), [admin, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
