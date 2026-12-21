import { useState } from 'react';
import { authService } from '../../services/adminService';
import { getApiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Btn, Card, Field, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import { formatDateTime } from '../../utils/format';

export default function Account() {
  const { admin } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [state, setState] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      setState({ errors: { confirm: 'Passwords do not match' } });
      return;
    }
    setState({ saving: true });
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setState({ ok: 'Password updated.' });
    } catch (err) {
      const x = getApiError(err);
      setState({ error: x.message, errors: x.errors });
    }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const errs = state.errors || {};

  return (
    <>
      <PageTitle title="Account" subtitle={`${admin?.name} · ${admin?.email} · ${admin?.role}`} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl font-bold uppercase">Change password</h2>
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <Field label="Current password" error={errs.currentPassword}><input type="password" autoComplete="current-password" className={inputCls} value={form.currentPassword} onChange={set('currentPassword')} /></Field>
            <Field label="New password" error={errs.newPassword} hint="At least 10 characters with upper and lower case letters and a number"><input type="password" autoComplete="new-password" className={inputCls} value={form.newPassword} onChange={set('newPassword')} /></Field>
            <Field label="Confirm new password" error={errs.confirm}><input type="password" autoComplete="new-password" className={inputCls} value={form.confirm} onChange={set('confirm')} /></Field>
            <Notice>{state.error}</Notice>
            <Notice kind="ok">{state.ok}</Notice>
            <Btn type="submit" disabled={state.saving}>{state.saving ? 'Saving…' : 'Update password'}</Btn>
          </form>
        </Card>
        <Card>
          <h2 className="font-display text-xl font-bold uppercase">Session</h2>
          <p className="mt-3 text-sm text-espresso/70">Last sign in: {formatDateTime(admin?.lastLoginAt) || '–'}</p>
          <p className="mt-2 text-sm text-espresso/70">Sessions expire automatically after 24 hours. New admin accounts are created from the server with <code className="rounded bg-espresso/5 px-1">npm run create-admin</code>.</p>
        </Card>
      </div>
    </>
  );
}
