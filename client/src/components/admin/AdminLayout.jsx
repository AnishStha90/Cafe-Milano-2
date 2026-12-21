import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Coffee, Images, Inbox, Users, FileText, UserCog, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../ui/Logo';

const NAV = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Coffee },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Users },
  { to: '/admin/content', label: 'Website content', icon: FileText },
  { to: '/admin/account', label: 'Account', icon: UserCog },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  // The content editor shows a live preview next to the form, so it uses the full width.
  const wide = useLocation().pathname.startsWith('/admin/content');

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
      {NAV.map(({ to, end, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors ${isActive ? 'bg-red text-white' : 'text-cream/70 hover:bg-cream/5 hover:text-cream'}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" /> {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[100svh] bg-[#f3ece1] text-espresso lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col gap-8 bg-espresso p-5 text-cream transition-transform lg:static lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <Link to="/admin" aria-label="Admin home"><Logo tone="dark" className="h-14" /></Link>
          <button type="button" className="flex h-10 w-10 items-center justify-center lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        {nav}
        <div className="space-y-2 border-t border-cream/10 pt-4 text-sm">
          <a href="/" target="_blank" rel="noreferrer" className="flex min-h-10 items-center gap-3 px-4 text-cream/60 hover:text-cream"><ExternalLink className="h-4 w-4" aria-hidden="true" /> View website</a>
          <p className="truncate px-4 text-cream/50">{admin?.email}</p>
          <button type="button" onClick={logout} className="flex min-h-10 w-full items-center gap-3 rounded-xl px-4 text-cream/80 hover:bg-cream/5">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-espresso/10 bg-[#f3ece1]/90 px-5 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15"><Menu className="h-5 w-5" /></button>
          <span className="font-display font-bold uppercase">Admin</span>
        </header>
        <main className={`mx-auto p-5 md:p-10 ${wide ? 'max-w-[110rem]' : 'max-w-7xl'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
