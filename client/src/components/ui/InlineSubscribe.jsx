import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useSubmit, isEmail } from '../../hooks/useSubmit';
import Honeypot from './Honeypot';
import Spinner from './Spinner';

/**
 * Single-field email form used for the newsletter and the Experience Center
 * launch list. `action` posts to the API.
 */
export default function InlineSubscribe({ action, id, label = 'Email address', cta = 'Subscribe', tone = 'dark', extra = {}, className = '' }) {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [localError, setLocalError] = useState('');
  const { status, message, errors, submit, loading } = useSubmit(action);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setLocalError('Enter a valid email address');
      return;
    }
    setLocalError('');
    const res = await submit({ email, website: hp, ...extra });
    if (res) setEmail('');
  };

  const err = localError || errors.email || (status === 'error' ? message : '');
  const light = tone === 'light';
  return (
    <form onSubmit={onSubmit} noValidate className={`relative ${className}`}>
      <Honeypot value={hp} onChange={setHp} />
      <label htmlFor={id} className={`label-tech mb-3 block ${light ? 'text-espresso/60' : 'text-espresso/60'}`}>
        {label}
      </label>
      <div className={`flex items-center gap-3 border-b pb-2 transition-colors focus-within:border-red ${light ? 'border-espresso/25' : 'border-espresso/25'}`}>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-invalid={Boolean(err)}
          aria-describedby={`${id}-msg`}
          className={`min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:opacity-40 ${light ? 'text-espresso' : 'text-espresso'}`}
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-red px-5 font-display text-[0.72rem] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-red-deep disabled:opacity-60"
        >
          {loading ? <Spinner /> : status === 'success' ? <Check className="h-4 w-4" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          <span>{cta}</span>
        </button>
      </div>
      <p id={`${id}-msg`} role={err ? 'alert' : 'status'} className={`mt-3 min-h-5 text-sm ${err ? 'text-red' : light ? 'text-green' : 'text-gold'}`}>
        {err || (status === 'success' ? message : '')}
      </p>
    </form>
  );
}
