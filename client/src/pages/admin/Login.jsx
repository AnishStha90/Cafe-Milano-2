import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getApiError } from '../../services/api';
import Logo from '../../components/ui/Logo';
import Spinner from '../../components/ui/Spinner';

export default function Login() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (status === 'authenticated') return <Navigate to={location.state?.from?.pathname || '/admin'} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Enter your email and password');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-deep px-5 py-16 text-cream">
      <div className="grain pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="absolute -left-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(184,121,67,.25),transparent_65%)]" />
      <form onSubmit={onSubmit} noValidate className="relative w-full max-w-md rounded-[2rem] border border-cream/10 bg-espresso/80 p-8 backdrop-blur-xl sm:p-10">
        <Logo eager tone="dark" className="h-20" />
        <h1 className="mt-10 flex items-center gap-3 font-display text-3xl font-bold uppercase tracking-tight">
          <Lock className="h-6 w-6 text-red" aria-hidden="true" /> Admin sign in
        </h1>
        <p className="mt-2 text-sm text-cream/60">Restricted area for Cafe Milano staff.</p>
        <div className="mt-8 space-y-6">
          <div>
            <label htmlFor="admin-email" className="label-tech text-cream/60">Email</label>
            <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="field-input text-cream" required />
          </div>
          <div>
            <label htmlFor="admin-password" className="label-tech text-cream/60">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field-input text-cream" required />
          </div>
        </div>
        <p className="mt-4 min-h-5 text-sm text-red" role="alert">{error}</p>
        <button type="submit" disabled={loading} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-red font-display text-sm font-medium uppercase tracking-[0.14em] text-white hover:bg-red-deep disabled:opacity-70">
          {loading && <Spinner />} Sign in
        </button>
      </form>
    </main>
  );
}
