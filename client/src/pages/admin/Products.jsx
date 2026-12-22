import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Star } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { assetUrl, getApiError } from '../../services/api';
import { Btn, Card, Empty, Field, Modal, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import ImageUpload from '../../components/admin/ImageUpload';
import { ROAST_LEVELS } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

const EMPTY = {
  name: '', brand: 'Cafe Milano', origin: '', coffeeType: '', roastLevel: 'Medium', tastingNotes: [], packaging: '',
  tagline: '', description: '', image: '', accentColor: '#E71917', price: '', sku: '', inStock: true, isDemo: false,
  isFeatured: false, isPublished: true, order: 0,
};

function ProductForm({ value, onChange, errors }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Name *" error={errors.name}><input className={inputCls} value={value.name} onChange={set('name')} /></Field>
      <Field label="Brand" error={errors.brand}><input className={inputCls} value={value.brand} onChange={set('brand')} /></Field>
      <Field label="Country / origin" error={errors.origin}><input className={inputCls} value={value.origin} onChange={set('origin')} /></Field>
      <Field label="Coffee type" error={errors.coffeeType} hint="e.g. Whole bean, Ground"><input className={inputCls} value={value.coffeeType} onChange={set('coffeeType')} /></Field>
      <Field label="Roast level" error={errors.roastLevel}>
        <select className={inputCls} value={value.roastLevel} onChange={set('roastLevel')}>
          <option value="">Not set</option>
          {ROAST_LEVELS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </Field>
      <Field label="Tasting notes" hint="Comma separated" error={errors.tastingNotes}>
        <input className={inputCls} value={value.tastingText} onChange={set('tastingText')} placeholder="Cocoa, Caramel, Toasted nut" />
      </Field>
      <Field label="Packaging information" error={errors.packaging} className="sm:col-span-2"><input className={inputCls} value={value.packaging} onChange={set('packaging')} /></Field>
      <Field label="Tagline" error={errors.tagline} className="sm:col-span-2"><input className={inputCls} value={value.tagline} onChange={set('tagline')} /></Field>
      <Field label="Description" error={errors.description} className="sm:col-span-2"><textarea rows={4} className={inputCls} value={value.description} onChange={set('description')} /></Field>
      <Field label="Photo (your real packaging works best)" error={errors.image} className="sm:col-span-2"><ImageUpload value={value.image} onChange={(image) => onChange({ ...value, image })} /></Field>
      <Field label="Accent colour (dot in the product list)" error={errors.accentColor}>
        <div className="flex gap-2">
          <input type="color" className="h-10 w-12 rounded-lg border border-espresso/15" value={value.accentColor} onChange={set('accentColor')} aria-label="Pick colour" />
          <input className={inputCls} value={value.accentColor} onChange={set('accentColor')} />
        </div>
      </Field>
      <Field label="Display order" error={errors.order}><input type="number" className={inputCls} value={value.order} onChange={set('order')} /></Field>
      <Field label="Price (future e-commerce)" error={errors.price} hint="Optional, not shown yet"><input type="number" min="0" className={inputCls} value={value.price ?? ''} onChange={set('price')} /></Field>
      <Field label="SKU" error={errors.sku}><input className={inputCls} value={value.sku || ''} onChange={set('sku')} /></Field>
      <div className="flex flex-wrap gap-5 sm:col-span-2">
        {[['isPublished', 'Published'], ['isFeatured', 'Featured'], ['inStock', 'In stock'], ['isDemo', 'Demonstration content']].map(([k, l]) => (
          <label key={k} className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(value[k])} onChange={set(k)} className="h-4 w-4 accent-red" /> {l}</label>
        ))}
      </div>
    </div>
  );
}

export default function Products() {
  const { admin } = useAuth();
  const { data, loading, error, reload } = useApi(() => adminService.products.list(), []);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const open = (p) => {
    setEditing(p ? p._id : 'new');
    setForm(p ? { ...EMPTY, ...p, price: p.price ?? '', tastingText: (p.tastingNotes || []).join(', ') } : { ...EMPTY, tastingText: '' });
    setErrors({});
    setMsg('');
  };
  const save = async () => {
    setSaving(true);
    setErrors({});
    setMsg('');
    const payload = { ...form, tastingNotes: form.tastingText.split(',').map((t) => t.trim()).filter(Boolean), price: form.price === '' ? null : Number(form.price), order: Number(form.order) || 0 };
    ['_id', 'slug', 'createdAt', 'updatedAt', '__v', 'currency', 'tastingText'].forEach((k) => delete payload[k]);
    try {
      if (editing === 'new') await adminService.products.create(payload);
      else await adminService.products.update(editing, payload);
      setEditing(null);
      reload();
    } catch (err) {
      const e = getApiError(err);
      setErrors(e.errors);
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };
  const toggle = async (p, key) => {
    await adminService.products.update(p._id, { [key]: !p[key] });
    reload();
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await adminService.products.remove(p._id);
      reload();
    } catch (err) {
      setMsg(getApiError(err).message);
    }
  };

  return (
    <>
      <PageTitle title="Products" subtitle="Everything shown in Our Coffee and on the product pages." actions={<Btn onClick={() => open(null)}><Plus className="h-4 w-4" /> New product</Btn>} />
      <Notice>{error?.message || (!editing && msg)}</Notice>
      <Card className="mt-4 overflow-x-auto p-0 md:p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-espresso/10 text-xs uppercase tracking-wider text-espresso/50">
            <tr><th className="p-4">Product</th><th className="p-4">Roast</th><th className="p-4">Origin</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-espresso/10">
            {(data?.items || []).map((p) => (
              <tr key={p._id}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: p.accentColor }}>{p.image && <img src={assetUrl(p.image)} alt="" className="h-full w-full object-cover" />}</span>
                    <span>
                      <span className="font-medium">{p.name}</span>
                      {p.isDemo && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-brown">Demo</span>}
                      <span className="block text-xs text-espresso/50">/coffee/{p.slug}</span>
                    </span>
                  </div>
                </td>
                <td className="p-4">{p.roastLevel || '–'}</td>
                <td className="p-4">{p.origin || '–'}</td>
                <td className="p-4">
                  <span className={`text-xs font-semibold ${p.isPublished ? 'text-green' : 'text-espresso/40'}`}>{p.isPublished ? 'Published' : 'Hidden'}</span>
                  {p.isFeatured && <Star className="ml-2 inline h-3.5 w-3.5 fill-gold text-gold" aria-label="Featured" />}
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-1">
                    <Btn variant="ghost" onClick={() => toggle(p, 'isPublished')} aria-label={p.isPublished ? 'Hide' : 'Publish'}>{p.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Btn>
                    <Btn variant="ghost" onClick={() => open(p)} aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></Btn>
                    {admin?.role === 'admin' && <Btn variant="danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></Btn>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data?.items?.length && <div className="p-6"><Empty>No products yet. Add your first coffee.</Empty></div>}
      </Card>
      <Modal
        open={Boolean(editing)}
        title={editing === 'new' ? 'New product' : 'Edit product'}
        onClose={() => setEditing(null)}
        footer={<><Btn variant="ghost" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save product'}</Btn></>}
      >
        {msg && <div className="mb-4"><Notice>{msg}</Notice></div>}
        <ProductForm value={form} onChange={setForm} errors={errors} />
      </Modal>
    </>
  );
}
