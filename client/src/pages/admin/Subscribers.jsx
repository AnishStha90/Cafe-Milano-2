import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Trash2, Search } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { Btn, Card, Empty, Notice, PageTitle, Pager, StatusPill, inputCls } from '../../components/admin/ui';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export default function Subscribers() {
  const { admin } = useAuth();
  const [params, setParams] = useSearchParams();
  const list = params.get('list') === 'launch' ? 'launch' : 'newsletter';
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi(() => adminService.subscribers.list(list, { q: query || undefined, page }), [list, query, page]);

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.email}?`)) return;
    await adminService.subscribers.remove(list, s._id);
    reload();
  };
  const toggle = async (s) => {
    const changes = list === 'newsletter' ? { status: s.status === 'subscribed' ? 'unsubscribed' : 'subscribed' } : { notified: !s.notified };
    await adminService.subscribers.update(list, s._id, changes);
    reload();
  };

  return (
    <>
      <PageTitle
        title="Subscribers"
        subtitle={list === 'launch' ? 'People waiting for Experience Center launch news.' : 'Newsletter sign-ups from the website.'}
        actions={<a href={adminService.subscribers.exportUrl(list)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-espresso/15 bg-white px-4 text-sm font-medium hover:border-espresso/40"><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</a>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Btn variant={list === 'newsletter' ? 'dark' : 'ghost'} onClick={() => { setParams({}); setPage(1); }}>Newsletter</Btn>
        <Btn variant={list === 'launch' ? 'dark' : 'ghost'} onClick={() => { setParams({ list: 'launch' }); setPage(1); }}>Experience Center launch list</Btn>
        <form onSubmit={(e) => { e.preventDefault(); setQuery(q); setPage(1); }} className="flex items-center gap-2">
          <input aria-label="Search by email" className={`${inputCls} !w-56`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email…" />
          <Btn variant="ghost" type="submit" aria-label="Search"><Search className="h-4 w-4" /></Btn>
        </form>
        <span className="ml-auto text-sm text-espresso/60">{data?.total ?? 0} total</span>
      </div>
      <Notice>{error?.message}</Notice>
      <Card className="overflow-x-auto p-0 md:p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-espresso/10 text-xs uppercase tracking-wider text-espresso/50">
            <tr><th className="p-4">Email</th><th className="p-4">Name</th>{list === 'launch' && <th className="p-4">Interests</th>}<th className="p-4">Joined</th><th className="p-4">Status</th><th className="p-4" /></tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {(data?.items || []).map((s) => (
              <tr key={s._id}>
                <td className="p-4 font-medium">{s.email}</td>
                <td className="p-4">{s.name || '–'}</td>
                {list === 'launch' && <td className="p-4 text-xs">{(s.interests || []).join(', ') || '–'}</td>}
                <td className="p-4 text-xs text-espresso/60">{formatDate(s.createdAt)}</td>
                <td className="p-4">
                  <button type="button" onClick={() => toggle(s)} className="text-left" title="Click to toggle">
                    {list === 'newsletter' ? <StatusPill status={s.status} /> : <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.notified ? 'bg-green/10 text-green' : 'bg-espresso/10'}`}>{s.notified ? 'Notified' : 'Waiting'}</span>}
                  </button>
                </td>
                <td className="p-4 text-right">{admin?.role === 'admin' && <Btn variant="danger" onClick={() => remove(s)} aria-label={`Remove ${s.email}`}><Trash2 className="h-4 w-4" /></Btn>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data?.items?.length && <div className="p-6"><Empty>No subscribers yet.</Empty></div>}
      </Card>
      <Pager page={data?.page} pages={data?.pages} onChange={setPage} />
    </>
  );
}
