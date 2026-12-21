import { useState } from 'react';
import { Download, Trash2, Search, Mail, Phone } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { getApiError } from '../../services/api';
import { Btn, Card, Empty, Modal, Notice, PageTitle, Pager, StatusPill, inputCls, Field } from '../../components/admin/ui';
import { formatDateTime } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

const STATUSES = ['new', 'in-progress', 'resolved', 'archived'];

export default function Enquiries() {
  const { admin } = useAuth();
  const [type, setType] = useState('business');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi(
    () => adminService.enquiries.list(type, { status: status || undefined, q: query || undefined, page }),
    [type, status, query, page]
  );
  const [active, setActive] = useState(null);
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');

  const update = async (item, changes) => {
    try {
      const r = await adminService.enquiries.update(type, item._id, changes);
      if (active?._id === item._id) setActive(r.item);
      reload();
    } catch (err) {
      setMsg(getApiError(err).message);
    }
  };
  const remove = async (item) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    await adminService.enquiries.remove(type, item._id);
    setActive(null);
    reload();
  };

  return (
    <>
      <PageTitle
        title="Enquiries"
        subtitle="Business, wholesale and general messages from the website."
        actions={<a href={adminService.enquiries.exportUrl(type)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-espresso/15 bg-white px-4 text-sm font-medium hover:border-espresso/40"><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</a>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[['business', 'Business & wholesale'], ['contact', 'General']].map(([k, l]) => (
          <Btn key={k} variant={type === k ? 'dark' : 'ghost'} onClick={() => { setType(k); setPage(1); }}>{l}</Btn>
        ))}
        <select aria-label="Filter by status" className={`${inputCls} !w-auto`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setQuery(q); setPage(1); }} className="flex items-center gap-2">
          <input aria-label="Search enquiries" className={`${inputCls} !w-56`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email…" />
          <Btn variant="ghost" type="submit" aria-label="Search"><Search className="h-4 w-4" /></Btn>
        </form>
      </div>
      <Notice>{error?.message || msg}</Notice>
      <Card className="overflow-x-auto p-0 md:p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-espresso/10 text-xs uppercase tracking-wider text-espresso/50">
            <tr><th className="p-4">From</th>{type === 'business' && <th className="p-4">Type</th>}<th className="p-4">Message</th><th className="p-4">Received</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {(data?.items || []).map((e) => (
              <tr key={e._id} className="cursor-pointer hover:bg-espresso/[0.02]" onClick={() => { setActive(e); setNotes(e.notes || ''); }}>
                <td className="p-4"><span className="font-medium">{e.fullName}</span><span className="block text-xs text-espresso/50">{e.businessName || e.email}</span></td>
                {type === 'business' && <td className="p-4 capitalize">{e.category}</td>}
                <td className="max-w-xs truncate p-4 text-espresso/70">{e.message}</td>
                <td className="p-4 text-xs text-espresso/60">{formatDateTime(e.createdAt)}</td>
                <td className="p-4" onClick={(ev) => ev.stopPropagation()}>
                  <select aria-label="Change status" className="rounded-full border border-espresso/15 bg-white px-2 py-1 text-xs" value={e.status} onChange={(ev) => update(e, { status: ev.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data?.items?.length && <div className="p-6"><Empty>No enquiries match these filters.</Empty></div>}
      </Card>
      <Pager page={data?.page} pages={data?.pages} onChange={setPage} />

      <Modal
        open={Boolean(active)}
        title={active ? `Enquiry from ${active.fullName}` : ''}
        onClose={() => setActive(null)}
        footer={
          active && (
            <>
              {admin?.role === 'admin' && <Btn variant="danger" onClick={() => remove(active)}><Trash2 className="h-4 w-4" /> Delete</Btn>}
              <Btn onClick={() => update(active, { notes })}>Save notes</Btn>
            </>
          )
        }
      >
        {active && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2"><StatusPill status={active.status} />{active.category && <span className="rounded-full bg-espresso/5 px-2.5 py-1 text-xs capitalize">{active.category}</span>}<span className="text-xs text-espresso/50">{formatDateTime(active.createdAt)}</span></div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><dt className="text-xs uppercase text-espresso/50">Business</dt><dd>{active.businessName || '–'}</dd></div>
              <div><dt className="text-xs uppercase text-espresso/50">Product interest</dt><dd>{active.productInterest || '–'}</dd></div>
              <div><dt className="text-xs uppercase text-espresso/50">Email</dt><dd><a className="inline-flex items-center gap-1 text-red" href={`mailto:${active.email}`}><Mail className="h-3.5 w-3.5" />{active.email}</a></dd></div>
              <div><dt className="text-xs uppercase text-espresso/50">Phone</dt><dd>{active.phone ? <a className="inline-flex items-center gap-1 text-red" href={`tel:${active.phone}`}><Phone className="h-3.5 w-3.5" />{active.phone}</a> : '–'}</dd></div>
            </dl>
            <div><p className="text-xs uppercase text-espresso/50">Message</p><p className="mt-1 whitespace-pre-wrap rounded-xl bg-white p-4">{active.message}</p></div>
            <Field label="Status">
              <select className={inputCls} value={active.status} onChange={(e) => update(active, { status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            </Field>
            <Field label="Internal notes"><textarea rows={3} className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}
