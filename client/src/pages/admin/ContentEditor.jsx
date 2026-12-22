import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ExternalLink, Monitor, MousePointerClick, Plus, RotateCcw, Smartphone, Trash2 } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { getApiError } from '../../services/api';
import { Btn, Card, Field, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import ImageUpload from '../../components/admin/ImageUpload';

// The page each block is previewed on.
const PREVIEW = {
  site: '/', contact: '/contact', home: '/', manifesto: '/', universe: '/', journey: '/', 'products-section': '/',
  story: '/', 'experience-teaser': '/', why: '/', 'gallery-section': '/', business: '/', about: '/about',
  'coffee-page': '/coffee', 'experience-center': '/experience-center', 'gallery-page': '/gallery', 'contact-page': '/contact', 'not-found': '/404-preview',
};

/** DOM id of a field in the form, so a click in the preview can scroll to it. */
export const fieldId = (name, index, sub) => ['cmf', name, index ?? null, sub ?? null].filter((x) => x !== null).join('-');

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

function TextInput({ type, value, onChange, id, options }) {
  if (type === 'select') {
    return (
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  }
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
    <fieldset id={fieldId(field.name)} className="rounded-xl">
      <legend className="text-xs font-semibold uppercase tracking-wider text-espresso/60">{field.label}</legend>
      <div className="mt-2 space-y-2">
        {value.map((v, i) => (
          <div key={i} id={fieldId(field.name, i)} className="flex items-start gap-2 rounded-xl">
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
    <fieldset id={fieldId(field.name)} className="rounded-xl">
      <legend className="text-xs font-semibold uppercase tracking-wider text-espresso/60">{field.label}</legend>
      <div className="mt-2 space-y-3">
        {value.map((row, i) => (
          <div key={i} id={fieldId(field.name, i)} className="rounded-xl border border-espresso/10 bg-[#faf6ef] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-espresso/50">#{i + 1}</span>
              <RowTools i={i} count={value.length} label={`entry ${i + 1}`} onMove={(a, d) => onChange(move(value, a, d))} onRemove={(a) => onChange(value.filter((_, j) => j !== a))} canRemove={!fixed} />
            </div>
            <div className="grid grid-cols-1 gap-3">
              {field.fields.map((sf) => (
                <div key={sf.name} id={fieldId(field.name, i, sf.name)} className="rounded-xl">
                <Field label={sf.label} as={sf.type === 'image' ? 'div' : undefined}>
                  <TextInput type={sf.type} value={row?.[sf.name]} onChange={(nv) => onChange(value.map((x, j) => (j === i ? { ...x, [sf.name]: nv } : x)))} />
                </Field>
                </div>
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

function BlockForm({ block, item, draft, setDraft, onSaved, focus }) {
  const [state, setState] = useState({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(item.data);
  const set = (name) => (v) => {
    setDraft({ ...draft, [name]: v });
    setState((st) => (st.msg ? {} : st));
  };

  // A click in the live preview: scroll to the field, flash it and focus its input.
  useEffect(() => {
    if (!focus || focus.block !== block.key || !focus.field) return undefined;
    const t = setTimeout(() => {
      const el =
        document.getElementById(fieldId(focus.field, focus.index, focus.sub)) ||
        document.getElementById(fieldId(focus.field, focus.index)) ||
        document.getElementById(fieldId(focus.field));
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('cm-flash');
      void el.offsetWidth; // restart the animation
      el.classList.add('cm-flash');
      el.querySelector('input:not([type=file]), textarea, select')?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(t);
  }, [focus, block.key]);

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
        <a href={PREVIEW[block.key] || '/'} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 text-sm text-red hover:underline">
          Open page <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="mt-5 space-y-5">
        {block.fields.map((f) => {
          const error = state.errors?.[f.name];
          if (f.type === 'list') return <ListField key={f.name} field={f} value={draft[f.name]} onChange={set(f.name)} error={error} />;
          if (f.type === 'items') return <ItemsField key={f.name} field={f} value={draft[f.name]} onChange={set(f.name)} error={error} />;
          return (
            <div key={f.name} id={fieldId(f.name)} className="rounded-xl">
              <Field label={f.label} error={error} as={f.type === 'image' ? 'div' : undefined}>
                <TextInput type={f.type} options={f.options} value={draft[f.name]} onChange={set(f.name)} />
              </Field>
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-espresso/10 bg-white px-5 py-4 md:-mx-6 md:px-6">
        {state.msg && <span className={`mr-auto text-sm ${state.ok ? 'text-green' : 'text-red'}`} role="status">{state.msg}</span>}
        {dirty && !state.msg && <span className="mr-auto text-sm text-espresso/50">Unsaved changes (shown in the preview)</span>}
        <Btn variant="ghost" onClick={() => setDraft(item.data)} disabled={!dirty || state.saving}><RotateCcw className="h-4 w-4" /> Undo changes</Btn>
        <Btn onClick={save} disabled={!dirty || state.saving}>{state.saving ? 'Saving…' : 'Save changes'}</Btn>
      </div>
    </Card>
  );
}

// maxHeight keeps the computer preview wider than tall, like a real screen.
const DEVICES = { computer: { width: 1280, maxHeight: 960, label: 'Computer', icon: Monitor }, phone: { width: 390, label: 'Phone', icon: Smartphone } };

/** The public site in an iframe, scaled to fit. Clicking inside it selects the field to edit. */
function LivePreview({ path, frameRef, onLoad, onScale }) {
  const [device, setDevice] = useState('computer');
  const wrap = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);
  const width = DEVICES[device].width;
  const scale = size.w ? Math.min(1, size.w / width) : 1;
  useEffect(() => onScale?.(scale), [scale, onScale]);
  const src = `${path}${path.includes('?') ? '&' : '?'}cmEdit=1`;

  return (
    <section aria-label="Live preview" className="flex h-full min-h-[480px] flex-col rounded-2xl border border-espresso/10 bg-white p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="flex items-center gap-2 text-sm font-semibold">
          Live preview
          <span className="hidden items-center gap-1 rounded-full bg-red/10 px-2.5 py-1 text-xs font-medium text-red sm:inline-flex">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" /> Click any text or image to edit it
          </span>
        </p>
        <div className="flex items-center gap-1" role="group" aria-label="Preview size">
          {Object.entries(DEVICES).map(([key, d]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDevice(key)}
              aria-pressed={device === key}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm ${device === key ? 'bg-espresso text-cream' : 'hover:bg-espresso/5'}`}
            >
              <d.icon className="h-4 w-4" aria-hidden="true" /> {d.label}
            </button>
          ))}
          <a href={path} target="_blank" rel="noreferrer" aria-label="Open page in a new tab" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-espresso/5">
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      <div ref={wrap} className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-espresso/5">
        {size.w > 0 && (
          <iframe
            ref={frameRef}
            key={`${src}-${device}`}
            title="Live preview of the website"
            src={src}
            onLoad={onLoad}
            className="absolute left-1/2 top-0 origin-top border-0 bg-white"
            style={{ width, height: Math.min(size.h / scale, DEVICES[device].maxHeight || Infinity), transform: `translateX(-50%) scale(${scale})` }}
          />
        )}
      </div>
    </section>
  );
}

/** Schema-driven editor with a clickable live preview of the website. */
export default function ContentEditor() {
  const { data, error, loading } = useApi(() => adminService.content.list(), []);
  const [items, setItems] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [active, setActive] = useState('home');
  const [focus, setFocus] = useState(null);
  const [path, setPath] = useState('/');
  const [notice, setNotice] = useState(null);
  const frame = useRef(null);
  const scrollOnLoad = useRef('home');
  const scaleRef = useRef(1);
  const onScale = useCallback(
    (s) => {
      scaleRef.current = s;
      post({ type: 'scale', scale: s });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (data?.items) setItems(data.items);
  }, [data]);

  const schema = useMemo(() => data?.schema || [], [data]);
  const groups = useMemo(() => {
    const g = {};
    for (const b of schema) (g[b.group] ||= []).push(b);
    return Object.entries(g);
  }, [schema]);
  const labels = useMemo(() => {
    const out = {};
    for (const b of schema) {
      out[b.key] = b.label;
      for (const f of b.fields) out[`${b.key}.${f.name}`] = f.label;
    }
    return out;
  }, [schema]);
  const block = schema.find((b) => b.key === active);
  const item = items?.find((i) => i.key === active);
  const draftOf = (key) => drafts[key] ?? items?.find((i) => i.key === key)?.data;

  const post = useCallback((msg) => frame.current?.contentWindow?.postMessage({ source: 'cm-admin', ...msg }, window.location.origin), []);

  // Messages from the preview iframe.
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.source !== 'cm-preview') return;
      const m = e.data;
      if (m.type === 'select' && typeof m.block === 'string' && schema.some((b) => b.key === m.block)) {
        setNotice(null);
        setActive(m.block);
        setFocus({ block: m.block, field: m.field, index: m.index, sub: m.sub, t: Date.now() });
      }
      if (m.type === 'source') setNotice(m.source === 'products' ? 'products' : 'gallery');
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [schema]);

  // When the preview (re)loads: send labels and unsaved drafts, then scroll to the chosen section.
  const onFrameLoad = () => {
    // The bridge loads lazily; give it a moment before talking to it.
    setTimeout(() => {
      post({ type: 'labels', labels });
      post({ type: 'scale', scale: scaleRef.current });
      Object.entries(drafts).forEach(([key, d]) => post({ type: 'draft', key, data: d }));
      if (scrollOnLoad.current) post({ type: 'scroll', block: scrollOnLoad.current });
      scrollOnLoad.current = null;
    }, 700);
  };

  // Choosing a section from the list moves the preview to it.
  const choose = (key) => {
    setActive(key);
    setFocus(null);
    setNotice(null);
    const target = PREVIEW[key] || '/';
    if (target !== path) {
      scrollOnLoad.current = key;
      setPath(target);
    } else post({ type: 'scroll', block: key });
  };

  const setDraft = (key) => (d) => {
    setDrafts((all) => ({ ...all, [key]: d }));
    post({ type: 'draft', key, data: d });
  };

  const onSaved = (key, saved) => {
    setItems((list) => list.map((i) => (i.key === key ? { key, data: saved.data, updatedAt: saved.updatedAt } : i)));
    setDrafts((all) => {
      const next = { ...all };
      delete next[key];
      return next;
    });
    post({ type: 'draft', key, data: saved.data });
  };

  const unsaved = (key) => drafts[key] && JSON.stringify(drafts[key]) !== JSON.stringify(items?.find((i) => i.key === key)?.data);

  return (
    <>
      <PageTitle title="Website content" subtitle="Every heading, paragraph, button, label and image on the website. Click anything in the preview to jump to it. Changes go live when you save." />
      <Notice>{error?.message}</Notice>
      {loading && <p className="text-espresso/60">Loading…</p>}
      {block && item && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(380px,1fr)_minmax(0,1.3fr)]">
          <div className="min-w-0 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-espresso/60">Section</span>
              <select value={active} onChange={(e) => choose(e.target.value)} className={`${inputCls} mt-1.5`}>
                {groups.map(([g, blocks]) => (
                  <optgroup key={g} label={g}>
                    {blocks.map((b) => <option key={b.key} value={b.key}>{b.label}{unsaved(b.key) ? ' •' : ''}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            {notice && (
              <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm" role="status">
                That comes from {notice === 'products' ? 'a product' : 'a gallery image'}. Edit it in{' '}
                <Link to={notice === 'products' ? '/admin/products' : '/admin/gallery'} className="font-semibold text-red underline">
                  {notice === 'products' ? 'Products' : 'Gallery'}
                </Link>
                .
              </p>
            )}
            <BlockForm key={active} block={block} item={item} draft={draftOf(active)} setDraft={setDraft(active)} onSaved={onSaved} focus={focus} />
          </div>
          <div className="min-w-0 xl:sticky xl:top-6 xl:h-[calc(100svh-3rem)] xl:self-start">
            <div className="h-[70svh] xl:h-full">
              <LivePreview path={path} frameRef={frame} onLoad={onFrameLoad} onScale={onScale} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
