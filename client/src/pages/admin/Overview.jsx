import { Link } from 'react-router-dom';
import { Coffee, Images, Inbox, Mail, BellRing } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { Card, PageTitle, StatusPill, Empty, Notice } from '../../components/admin/ui';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/format';

export default function Overview() {
  const { admin } = useAuth();
  const { data, loading, error } = useApi(() => adminService.overview(), []);
  const s = data?.stats || {};
  const cards = [
    { label: 'New enquiries', value: s.newEnquiries, sub: `${s.totalEnquiries ?? 0} total`, icon: Inbox, to: '/admin/enquiries', accent: 'text-red' },
    { label: 'Launch list', value: s.launch, sub: `${s.launchWeek ?? 0} this week`, icon: BellRing, to: '/admin/subscribers?list=launch', accent: 'text-brown' },
    { label: 'Newsletter', value: s.newsletter, sub: 'subscribed', icon: Mail, to: '/admin/subscribers', accent: 'text-green' },
    { label: 'Products', value: s.products, sub: 'in catalogue', icon: Coffee, to: '/admin/products', accent: 'text-caramel' },
    { label: 'Gallery items', value: s.gallery, sub: 'images', icon: Images, to: '/admin/gallery', accent: 'text-gold' },
  ];
  const cats = data?.businessByCategory || {};
  const maxCat = Math.max(1, ...Object.values(cats));

  return (
    <>
      <PageTitle title={`Hello, ${admin?.name?.split(' ')[0] || 'there'}`} subtitle="Here is what's happening across the website." />
      <Notice>{error?.message}</Notice>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, sub, icon: Icon, to, accent }) => (
          <Link key={label} to={to} className="group rounded-2xl border border-espresso/10 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <Icon className={`h-5 w-5 ${accent}`} aria-hidden="true" />
            <p className="mt-4 font-display text-4xl font-bold">{loading ? '–' : value ?? 0}</p>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs text-espresso/50">{sub}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-display text-lg font-bold uppercase">Latest enquiries</h2>
          <ul className="mt-4 divide-y divide-espresso/10">
            {(data?.recent || []).map((e) => (
              <li key={e._id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="font-medium">{e.fullName}</span>
                <span className="text-espresso/50">{e.businessName}</span>
                <span className="rounded-full bg-espresso/5 px-2 py-0.5 text-xs capitalize">{e.category}</span>
                <StatusPill status={e.status} />
                <span className="ml-auto text-xs text-espresso/50">{formatDateTime(e.createdAt)}</span>
              </li>
            ))}
          </ul>
          {!loading && !data?.recent?.length && <Empty>No enquiries yet.</Empty>}
        </Card>
        <Card>
          <h2 className="font-display text-lg font-bold uppercase">Business enquiries by type</h2>
          <ul className="mt-5 space-y-4">
            {['wholesale', 'distribution', 'retail', 'hospitality'].map((k) => (
              <li key={k}>
                <div className="flex justify-between text-sm capitalize"><span>{k}</span><span className="font-semibold">{cats[k] || 0}</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-espresso/5">
                  <div className="h-2 rounded-full bg-red transition-all" style={{ width: `${((cats[k] || 0) / maxCat) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
