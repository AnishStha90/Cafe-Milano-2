import { useCallback, useRef, useState } from 'react';
import { getApiError } from '../services/api';

/**
 * Small form-submission state machine: idle → loading → success | error.
 * Also records when the form was first interacted with (spam timing check).
 */
export function useSubmit(action) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const startedAt = useRef(Date.now());

  const submit = useCallback(
    async (payload) => {
      setStatus('loading');
      setErrors({});
      setMessage('');
      try {
        const res = await action({ ...payload, formStartedAt: startedAt.current });
        setStatus('success');
        setMessage(res?.message || 'Thank you.');
        return res;
      } catch (err) {
        const e = getApiError(err);
        setStatus('error');
        setMessage(e.message);
        setErrors(e.errors);
        return null;
      }
    },
    [action]
  );

  const reset = useCallback(() => {
    setStatus('idle');
    setMessage('');
    setErrors({});
    startedAt.current = Date.now();
  }, []);

  return { status, message, errors, setErrors, submit, reset, loading: status === 'loading' };
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
