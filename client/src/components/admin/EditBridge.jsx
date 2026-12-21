import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAllContent } from '../../context/ContentContext';
import { postToAdmin } from '../../utils/editMode';

/*
 * Runs inside the admin "Live preview" iframe only.
 * - Hovering text or an image outlines it and names the field it comes from.
 * - Clicking tells the admin which content block and field to open.
 * - Links and buttons don't navigate or submit while previewing.
 *
 * Fields are found by matching what is on screen against the content values,
 * preferring the block of the section clicked ([data-cm-block]).
 */

const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
const pathOf = (src) => {
  try {
    return new URL(src, window.location.href).pathname;
  } catch {
    return src;
  }
};

// Flatten content into { block, field, index, sub, value, kind } entries.
function flatten(content) {
  const out = [];
  for (const [block, data] of Object.entries(content || {})) {
    for (const [field, v] of Object.entries(data || {})) {
      if (typeof v === 'string') out.push({ block, field, value: v });
      else if (Array.isArray(v)) {
        v.forEach((item, index) => {
          if (typeof item === 'string') out.push({ block, field, index, value: item });
          else if (item && typeof item === 'object')
            Object.entries(item).forEach(([sub, sv]) => typeof sv === 'string' && out.push({ block, field, index, sub, value: sv }));
        });
      }
    }
  }
  return out.filter((e) => e.value);
}

const isImagePath = (v) => /^(\/(media|uploads)\/|https:\/\/)/.test(v);

function score(entry, text, hint) {
  const v = norm(entry.value);
  if (!v || !text || isImagePath(entry.value)) return 0;
  let s = 0;
  if (v === text) s = 10;
  else if (v.length > 3 && text.includes(v)) s = 4 + Math.min(4, v.length / Math.max(text.length, 1) * 4);
  else if (text.length > 3 && v.includes(text)) s = 2 + Math.min(3, text.length / v.length * 3);
  if (s && entry.block === hint) s += 6;
  return s;
}

/** Find the content field behind the element under the pointer. */
function locate(target, entries) {
  if (!target || target.closest('[data-cm-ignore]')) return null;
  const blockEl = target.closest('[data-cm-block]');
  const hint = blockEl?.getAttribute('data-cm-block') || null;
  const source = target.closest('[data-cm-source]')?.getAttribute('data-cm-source');

  // Images: match the file path.
  const img = target.tagName === 'IMG' ? target : target.closest('[data-mask], picture')?.querySelector('img');
  if (img?.getAttribute('src')) {
    const p = pathOf(img.getAttribute('src'));
    const variants = [p, p.replace('-sm.webp', '.webp')];
    const hits = entries.filter((e) => isImagePath(e.value) && variants.includes(pathOf(e.value)));
    const hit = hits.find((e) => e.block === hint) || hits[0];
    if (hit) return { ...hit, el: img.closest('[data-mask]')?.parentElement || img };
  }

  // Text: from the element outwards, take the first level with a good match.
  let el = target;
  for (let depth = 0; el && depth < 6 && el !== document.body; depth += 1, el = el.parentElement) {
    if (el.matches('main, section, footer, header, nav, [data-cm-block]') && depth > 0) break;
    const texts = [norm(el.getAttribute('aria-label')), norm(el.innerText)].filter((t) => t && t.length < 1200);
    let best = null;
    for (const text of texts) {
      for (const e of entries) {
        const s = score(e, text, hint);
        if (s > (best?.s || 0)) best = { ...e, s };
      }
    }
    if (best && best.s >= 4) return { ...best, el };
  }
  if (source) return { source, el: target.closest('[data-cm-source]') };
  return hint ? { block: hint, el: blockEl, sectionOnly: true } : null;
}

export default function EditBridge() {
  const content = useAllContent();
  const entries = useRef([]);
  const [labels, setLabels] = useState({});
  const [scale, setScale] = useState(1); // the admin shrinks the preview; keep the label readable
  const [box, setBox] = useState(null);
  const hoverEl = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    entries.current = flatten(content);
  }, [content]);

  // Messages from the admin: field labels and "scroll to this section".
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.source !== 'cm-admin') return;
      if (e.data.type === 'labels' && e.data.labels) setLabels(e.data.labels);
      if (e.data.type === 'scale' && e.data.scale > 0) setScale(Math.max(0.2, Math.min(1, e.data.scale)));
      if (e.data.type === 'scroll' && typeof e.data.block === 'string') {
        const el = document.querySelector(`[data-cm-block="${CSS.escape(e.data.block)}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('message', onMessage);
    postToAdmin({ type: 'ready', path: pathname });
    return () => window.removeEventListener('message', onMessage);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.add('cm-edit-mode');
    let raf = 0;
    const describe = (hit) => {
      if (!hit) return '';
      if (hit.source) return hit.source === 'products' ? 'Edit in Products' : 'Edit in Gallery';
      const block = labels[hit.block] || hit.block;
      if (hit.sectionOnly) return block;
      const field = labels[`${hit.block}.${hit.field}`] || hit.field;
      return `${block} › ${field}${hit.index !== undefined ? ` ${hit.index + 1}` : ''}`;
    };
    const update = (target) => {
      const hit = locate(target, entries.current);
      hoverEl.current = hit;
      if (!hit?.el) return setBox(null);
      const r = hit.el.getBoundingClientRect();
      return setBox({ top: r.top, left: r.left, width: r.width, height: r.height, label: describe(hit) });
    };
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => update(e.target));
    };
    const onScroll = () => setBox(null);
    const onClick = (e) => {
      // Block navigation, form submits and other actions inside the preview.
      e.preventDefault();
      e.stopPropagation();
      const hit = locate(e.target, entries.current);
      if (!hit) return;
      if (hit.source) postToAdmin({ type: 'source', source: hit.source });
      else postToAdmin({ type: 'select', block: hit.block, field: hit.sectionOnly ? null : hit.field, index: hit.index ?? null, sub: hit.sub ?? null });
    };
    const onSubmit = (e) => e.preventDefault();
    document.addEventListener('pointermove', onMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cm-edit-mode');
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
      window.removeEventListener('scroll', onScroll);
    };
  }, [labels]);

  if (!box) return null;
  const fs = 12 / scale;
  const above = box.top > fs * 2.4;
  return (
    <div data-cm-ignore aria-hidden="true" className="pointer-events-none fixed inset-0 z-[300]">
      <div
        className="absolute rounded-md outline outline-2 outline-offset-2 outline-[#E71917]"
        style={{ top: box.top, left: box.left, width: box.width, height: box.height, background: 'rgba(231,25,23,0.06)' }}
      />
      {box.label && (
        <span
          className="absolute whitespace-nowrap rounded-md bg-[#E71917] font-sans font-semibold normal-case leading-none tracking-normal text-white shadow-lg"
          style={{ fontSize: fs, padding: `${fs * 0.45}px ${fs * 0.7}px`, top: above ? box.top - fs * 2.2 : box.top + box.height + fs * 0.5, left: Math.max(4, box.left) }}
        >
          ✎ {box.label} · click to edit
        </span>
      )}
    </div>
  );
}
