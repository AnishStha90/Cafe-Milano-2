import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { getApiError } from '../../services/api';
import { Btn, Card, Field, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import ImageUpload from '../../components/admin/ImageUpload';

// Where each block appears on the public site (for the "View on site" link).
const PREVIEW = {
  site: '/', contact: '/contact', home: '/', manifesto: '/', universe: '/#universe', journey: '/', 'products-section': '/',
  story: '/about', 'experience-teaser': '/', why: '/', 'gallery-section': '/', business: '/#enquiry', about: '/about',
  'coffee-page': '/coffee', 'experience-center': '/experience-center', 'gallery-page': '/gallery', 'contact-page': '/contact', 'not-found': '/404-preview',
};

const move = (arr, i, d) => {
  const next = [...arr];
  const j = i + d;
  if (j < 0 || j >= next.length) return next;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

function RowTools({ i, count, onMove, onRemove, canRemove, label }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={() => onMove(i, -1)} disabled={i === 0} aria-label={`Move ${label} up`} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-espresso/5 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
      <button type="button" onClick={() => onMove(i, 1)} disabled={i === count - 1} aria-label={`Move ${label} down`} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-espresso/5 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
      {canRemove && (
        <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${label}`} className="flex h-9 w-9 items-center justify-center rounded-full text-red hover:bg-red/10"><Trash2 className="h-4 w-4" /></button>
      )}
    </div>
  );
}

function TextInput({ type, value, onChange, id }) {
  if (type === 'image') return <ImageUpload value={value} onChange={onChange} />;
  return type === 'textarea' ? (
    <textarea id={id} rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y`} />
  ) : (
    <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} />
  );
}

function ListField({ field, value = [], onChange, error }) {
  const fixed = field.minItems && field.minItems === field.maxItems;
  const canAdd = !fixed && value.length < (field.maxItems || 20);
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-wider text-espresso/60">{field.label}</legend>
      <div className="mt-2 space-y-2">
        {value.map((v, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <TextInput type={field.itemType === 'textarea' ? 'textarea' : 'text'} value={v} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} />
            </div>
            <RowTools i={i} count={value.length} label="entry" onMove={(a, d) => onChange(move(value, a, d))} onRemove={(a) => onChange(value.filter((_, j) => j !== a))} canRemove={!fixed} />
          </div>
        ))}
      </div>
      {canAdd && (
        <Btn variant="ghost" className="mt-2" onClick={() => onChange([...value, ''])}><Plus className="h-4 w-4" /> Add</Btn>
      )}
      {error && <p className="mt-1 text-xs text-red">{error}</p>}
    </fieldset>
  );
}

function ItemsField({ field, value = [], onChange, error }) {
  const fixed = field.minItems && field.minItems === field.maxItems;
  const canAdd = !fixed && value.length < (field.maxItems || 20);
  const blank = Object.fromEntries(field.fields.map((f) => [f.name, '']));
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-wider text-espresso/60">{field.label}</legend>
      <div className="mt-2 space-y-3">
        {value.map((row, i) => (
          <div key={i} className="rounded-xl border border-espresso/10 bg-[#faf6ef] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-espresso/50">#{i + 1}</span>
              <RowTools i={i} count={value.length} label={`entry ${i + 1}`} onMove={(a, d) => onChange(move(value, a, d))} onRemove={(a) => onChange(value.filter((_, j) => j !== a))} canRemove={!fixed} />
            </div>
            <div className="grid grid-cols-1 gap-3">
              {field.fields.map((sf) => (
                <Field key={sf.name} label={sf.label} as={sf.type === 'image' ? 'div' : undefined}>
                  <TextInput type={sf.type} value={row?.[sf.name]} onChange={(nv) => onChange(value.map((x, j) => (j === i ? { ...x, [sf.name]: nv } : x)))} />
                </Field>
              ))}
            </div>
          </div>
        ))}
      </div>
      {canAdd && (
        <Btn variant="ghost" className="mt-3" onClick={() => onChange([...value, blank])}><Plus className="h-4 w-4" /> Add entry</Btn>
      )}
      {fixed && <p className="mt-2 text-xs text-espresso/50">This section always has {field.minItems} entries (one per animation step).</p>}
      {error && <p className="mt-1 text-xs text-red">{error}</p>}
    </fieldset>
  );
}

function BlockForm({ block, item, onSaved }) {
  const [draft, setDraft] = useState(item.data);
  const [state, setState] = useState({});
  // After a save, the saved version becomes the new baseline (the form remounts per block).
  useEffect(() => setDraft(item.data), [item]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(item.data);
  const set = (name) => (v) => {
    setDraft((d) => ({ ...d, [name]: v }));
    setState((st) => (st.msg ? {} : st));
  };

  const save = async () => {
    setState({ saving: true });
    try {
      const res = await adminService.content.save(block.key, draft);
      setState({ ok: true, msg: 'Saved. Changes are live on the website.' });
      onSaved(block.key, res.item);
    } catch (err) {
      const e = getApiError(err);
      setState({ ok: false, msg: e.message, errors: e.errors });
    }
  };

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-espresso/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold uppercase">{block.label}</h2>
          {block.hint && <p className="mt-1 text-sm text-espresso/60">{block.hint}</p>}
          {item.updatedAt && <p className="mt-1 text-xs text-espresso/40">Last saved {new Date(item.updatedAt).toLocaleString()}</p>}
        </div>
        {PREVIEW[block.key] && (
          <a href={PREVIEW[block.key]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-red hover:underline">
            View on site <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      <div className="mt-5 space-y-5">
        {block.fields.map((f) => {
          const error = state.errors?.[f.name];
          if (f.type === 'list') return <ListField key={f.name} field={f} value={draft[f.name]} onChange={set(f.name)} error={error} />;
          if (f.type === 'items') return <ItemsField key={f.name} field={f} value={draft[f.name]} onChange={set(f.name)} error={error} />;
          return (
            <Field key={f.name} label={f.label} error={error} as={f.type === 'image' ? 'div' : undefined}>
              <TextInput type={f.type} value={draft[f.name]} onChange={set(f.name)} />
            </Field>
          );
        })}
      </div>
      <div className="sticky bottom-0 -mx-5 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-espresso/10 bg-white px-5 py-4 md:-mx-6 md:px-6">
        {state.msg && <span className={`mr-auto text-sm ${state.ok ? 'text-green' : 'text-red'}`} role="status">{state.msg}</span>}
        {dirty && !state.msg && <span className="mr-auto text-sm text-espresso/50">Unsaved changes</span>}
        <Btn variant="ghost" onClick={() => setDraft(item.data)} disabled={!dirty || state.saving}><RotateCcw className="h-4 w-4" /> Undo changes</Btn>
        <Btn onClick={save} disabled={!dirty || state.saving}>{state.saving ? 'Saving…' : 'Save changes'}</Btn>
      </div>
    </Card>
  );
}

/** Schema-driven editor: every block of website copy is listed and editable here. */
export default function ContentEditor() {
  const { data, error, loading } = useApi(() => adminService.content.list(), []);
  const [items, setItems] = useState(null);
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (data?.items) setItems(data.items);
  }, [data]);

  const schema = useMemo(() => data?.schema || [], [data]);
  const groups = useMemo(() => {
    const g = {};
    for (const b of schema) (g[b.group] ||= []).push(b);
    return Object.entries(g);
  }, [schema]);
  const block = schema.find((b) => b.key === active);
  const item = items?.find((i) => i.key === active);

  const onSaved = (key, saved) => setItems((list) => list.map((i) => (i.key === key ? { key, data: saved.data, updatedAt: saved.updatedAt } : i)));

  return (
    <>
      <PageTitle title="Website content" subtitle="Every heading, paragraph, button and label on the public website. Changes go live as soon as you save." />
      <Notice>{error?.message}</Notice>
      {loading && <p className="text-espresso/60">Loading…</p>}
      {block && item && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="Content sections" className="lg:sticky lg:top-6 lg:self-start">
            <label className="lg:hidden">
              <span className="sr-only">Section</span>
              <select value={active} onChange={(e) => setActive(e.target.value)} className={inputCls}>
                {groups.map(([g, blocks]) => (
                  <optgroup key={g} label={g}>
                    {blocks.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="hidden space-y-5 lg:block">
              {groups.map(([g, blocks]) => (
                <div key={g}>
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-espresso/40">{g}</p>
                  <ul className="mt-1.5 space-y-0.5">
                    {blocks.map((b) => (
                      <li key={b.key}>
                        <button
                          type="button"
                          onClick={() => setActive(b.key)}
                          aria-current={active === b.key || undefined}
                          className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${active === b.key ? 'bg-espresso text-cream' : 'hover:bg-espresso/5'}`}
                        >
                          {b.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
          <BlockForm key={active} block={block} item={item} onSaved={onSaved} />
        </div>
      )}
    </>
  );
}
