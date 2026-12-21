import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { assetUrl, getApiError } from '../../services/api';
import { Btn, Empty, Field, Modal, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import ImageUpload from '../../components/admin/ImageUpload';
import { GALLERY_CATEGORIES } from '../../config/site';
import { useAuth } from '../../context/AuthContext';

const EMPTY = { title: '', caption: '', alt: '', image: '', category: 'Coffee', layout: 'square', isDemo: false, isPublished: true, order: 0 };

export default function GalleryAdmin() {
  const { admin } = useAuth();
  const [category, setCategory] = useState('');
  const { data, loading, error, reload } = useApi(() => adminService.gallery.list(category ? { category } : {}), [category]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const open = (item) => {
    setEditing(item ? item._id : 'new');
    setForm(item ? { ...EMPTY, ...item } : EMPTY);
    setErrors({});
    setMsg('');
  };
  const save = async () => {
    const payload = { ...form, order: Number(form.order) || 0 };
    ['_id', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete payload[k]);
    try {
      if (editing === 'new') await adminService.gallery.create(payload);
      else await adminService.gallery.update(editing, payload);
      setEditing(null);
      reload();
    } catch (err) {
      const e = getApiError(err);
      setErrors(e.errors);
      setMsg(e.message);
    }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    await adminService.gallery.remove(item._id);
    reload();
  };

  return (
    <>
      <PageTitle title="Gallery" subtitle="Images shown on the gallery page and home page strip." actions={<Btn onClick={() => open(null)}><Plus className="h-4 w-4" /> Add image</Btn>} />
      <div className="mb-6 flex flex-wrap gap-2">
        {['', ...GALLERY_CATEGORIES].map((c) => (
          <Btn key={c || 'all'} variant={category === c ? 'dark' : 'ghost'} onClick={() => setCategory(c)}>{c || 'All'}</Btn>
        ))}
      </div>
      <Notice>{error?.message}</Notice>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(data?.items || []).map((item) => (
          <li key={item._id} className="overflow-hidden rounded-2xl border border-espresso/10 bg-white">
            <div className="relative aspect-[4/3] bg-espresso/5">
              <img src={assetUrl(item.image)} alt={item.alt} className="h-full w-full object-cover" loading="lazy" />
              {!item.isPublished && <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">Hidden</span>}
              {item.isDemo && <span className="absolute right-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase text-espresso">Demo</span>}
            </div>
            <div className="flex items-start justify-between gap-2 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{item.title}</p>
                <p className="text-xs text-espresso/50">{item.category} · {item.layout}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Btn variant="ghost" onClick={() => open(item)} aria-label={`Edit ${item.title}`}><Pencil className="h-4 w-4" /></Btn>
                {admin?.role === 'admin' && <Btn variant="danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Trash2 className="h-4 w-4" /></Btn>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!loading && !data?.items?.length && <Empty>No images in this category.</Empty>}
      <Modal open={Boolean(editing)} title={editing === 'new' ? 'Add image' : 'Edit image'} onClose={() => setEditing(null)} footer={<><Btn variant="ghost" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={save}>Save</Btn></>}>
        {msg && <div className="mb-4"><Notice>{msg}</Notice></div>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Image *" error={errors.image} className="sm:col-span-2"><ImageUpload value={form.image} onChange={(image) => setForm({ ...form, image })} /></Field>
          <Field label="Title *" error={errors.title}><input className={inputCls} value={form.title} onChange={set('title')} /></Field>
          <Field label="Category *" error={errors.category}>
            <select className={inputCls} value={form.category} onChange={set('category')}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field label="Alt text (for screen readers) *" error={errors.alt} className="sm:col-span-2"><input className={inputCls} value={form.alt} onChange={set('alt')} /></Field>
          <Field label="Caption" error={errors.caption} className="sm:col-span-2"><input className={inputCls} value={form.caption || ''} onChange={set('caption')} /></Field>
          <Field label="Layout" hint="Shape in the masonry grid">
            <select className={inputCls} value={form.layout} onChange={set('layout')}><option value="square">Square</option><option value="tall">Tall</option><option value="wide">Wide</option></select>
          </Field>
          <Field label="Order"><input type="number" className={inputCls} value={form.order} onChange={set('order')} /></Field>
          <div className="flex gap-5 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-red" checked={form.isPublished} onChange={set('isPublished')} /> Published</label>
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-red" checked={form.isDemo} onChange={set('isDemo')} /> Demonstration content</label>
          </div>
        </div>
      </Modal>
    </>
  );
}
