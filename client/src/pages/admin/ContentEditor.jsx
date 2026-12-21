import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { adminService } from '../../services/adminService';
import { getApiError } from '../../services/api';
import { Btn, Card, Field, Notice, PageTitle, inputCls } from '../../components/admin/ui';
import { DEFAULT_CONTENT } from '../../config/defaultContent';

function useBlock(items, key) {
  const [value, setValue] = useState(DEFAULT_CONTENT[key]);
  useEffect(() => {
    const found = items?.find((i) => i.key === key);
    if (found) setValue({ ...DEFAULT_CONTENT[key], ...found.data });
  }, [items, key]);
  return [value, setValue];
}

function SaveBar({ onSave, state }) {
  return (
    <div className="mt-6 flex items-center justify-end gap-3">
      {state.msg && <span className={`text-sm ${state.ok ? 'text-green' : 'text-red'}`} role="status">{state.msg}</span>}
      <Btn onClick={onSave} disabled={state.saving}>{state.saving ? 'Saving…' : 'Save changes'}</Btn>
    </div>
  );
}

function useSaver(key, label) {
  const [state, setState] = useState({});
  const save = async (data) => {
    setState({ saving: true });
    try {
      await adminService.content.save(key, data, label);
      setState({ ok: true, msg: 'Saved. Changes are live.' });
    } catch (err) {
      setState({ ok: false, msg: getApiError(err).message });
    }
  };
  return [state, save];
}

export default function ContentEditor() {
  const { data, error } = useApi(() => adminService.content.list(), []);
  const items = data?.items;
  const [contact, setContact] = useBlock(items, 'contact');
  const [story, setStory] = useBlock(items, 'story');
  const [ec, setEc] = useBlock(items, 'experience-center');
  const [cState, saveContact] = useSaver('contact', 'Contact details');
  const [sState, saveStory] = useSaver('story', 'Brand story');
  const [eState, saveEc] = useSaver('experience-center', 'Experience Center');

  const setC = (k) => (e) => setContact({ ...contact, [k]: e.target.value });

  return (
    <>
      <PageTitle title="Website content" subtitle="Edit copy and details used across the public website." />
      <Notice>{error?.message}</Notice>
      <div className="space-y-6">
        <Card>
          <h2 className="font-display text-xl font-bold uppercase">Contact details</h2>
          <p className="text-sm text-espresso/60">Shown in the footer and on the Contact page. Leave a field empty to hide it.</p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[['email', 'Email'], ['phone', 'Phone'], ['address', 'Address / location'], ['hours', 'Opening hours'], ['instagram', 'Instagram URL'], ['facebook', 'Facebook URL']].map(([k, l]) => (
              <Field key={k} label={l}><input className={inputCls} value={contact[k] || ''} onChange={setC(k)} /></Field>
            ))}
          </div>
          <SaveBar state={cState} onSave={() => saveContact(contact)} />
        </Card>

        <Card>
          <h2 className="font-display text-xl font-bold uppercase">Brand story</h2>
          <p className="text-sm text-espresso/60">Used on the home page and About page. Only include facts you can confirm.</p>
          <Field label="Introduction" className="mt-5"><textarea rows={3} className={inputCls} value={story.intro} onChange={(e) => setStory({ ...story, intro: e.target.value })} /></Field>
          <div className="mt-5 space-y-4">
            {(story.chapters || []).map((c, i) => (
              <div key={i} className="grid grid-cols-1 gap-3 rounded-xl border border-espresso/10 p-4 sm:grid-cols-[1fr_2fr_auto]">
                <Field label={`Chapter ${i + 1} title`}><input className={inputCls} value={c.title} onChange={(e) => setStory({ ...story, chapters: story.chapters.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} /></Field>
                <Field label="Text"><textarea rows={2} className={inputCls} value={c.body} onChange={(e) => setStory({ ...story, chapters: story.chapters.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)) })} /></Field>
                <Btn variant="danger" className="self-end" onClick={() => setStory({ ...story, chapters: story.chapters.filter((_, j) => j !== i) })} aria-label={`Remove chapter ${i + 1}`}><Trash2 className="h-4 w-4" /></Btn>
              </div>
            ))}
            {(story.chapters || []).length < 4 && (
              <Btn variant="ghost" onClick={() => setStory({ ...story, chapters: [...(story.chapters || []), { title: '', body: '' }] })}><Plus className="h-4 w-4" /> Add chapter</Btn>
            )}
          </div>
          <SaveBar state={sState} onSave={() => saveStory(story)} />
        </Card>

        <Card>
          <h2 className="font-display text-xl font-bold uppercase">Experience Center</h2>
          <p className="text-sm text-espresso/60">Do not add an opening date until it is confirmed.</p>
          <div className="mt-5 grid gap-4">
            <Field label="Status label"><input className={inputCls} value={ec.status} onChange={(e) => setEc({ ...ec, status: e.target.value })} /></Field>
            <Field label="Introduction"><textarea rows={3} className={inputCls} value={ec.intro} onChange={(e) => setEc({ ...ec, intro: e.target.value })} /></Field>
            <Field label="Planned experiences" hint="One per line"><textarea rows={5} className={inputCls} value={(ec.categories || []).join('\n')} onChange={(e) => setEc({ ...ec, categories: e.target.value.split('\n') })} /></Field>
            <Field label="Disclaimer"><textarea rows={2} className={inputCls} value={ec.disclaimer} onChange={(e) => setEc({ ...ec, disclaimer: e.target.value })} /></Field>
          </div>
          <SaveBar state={eState} onSave={() => saveEc({ ...ec, categories: (ec.categories || []).map((c) => c.trim()).filter(Boolean) })} />
        </Card>
      </div>
    </>
  );
}
