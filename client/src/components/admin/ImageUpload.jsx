import { useState } from 'react';
import { Upload } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { assetUrl, getApiError } from '../../services/api';
import { inputCls } from './ui';
import Spinner from '../ui/Spinner';

/** Image field: upload a file to the server or paste a path/URL. */
export default function ImageUpload({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { url } = await adminService.upload(file);
      onChange(url);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-espresso/5">
        {value ? <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="flex-1 space-y-2">
        <input className={inputCls} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="/uploads/... or https://..." aria-label="Image path or URL" />
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-espresso/15 bg-white px-4 text-sm font-medium hover:border-espresso/40">
          {busy ? <Spinner /> : <Upload className="h-4 w-4" aria-hidden="true" />} Upload image
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={onFile} />
        </label>
        {error && <p className="text-xs text-red" role="alert">{error}</p>}
        <p className="text-xs text-espresso/50">JPG, PNG, WebP or AVIF, up to 5 MB. WebP is recommended.</p>
      </div>
    </div>
  );
}
