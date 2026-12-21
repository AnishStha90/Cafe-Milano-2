import SiteContent from '../models/SiteContent.js';
import { AppError } from '../utils/AppError.js';
import { CONTENT_DEFAULTS, normalizeContent, publicSchema, sanitizeContent, schemaFor } from '../utils/contentSchema.js';

// Public: every content block, keyed. Blocks that were never saved are
// filled from schema defaults so new sections work right after deploy.
export async function listPublic(_req, res) {
  const docs = await SiteContent.find().lean();
  const saved = Object.fromEntries(docs.map((d) => [d.key, d.data]));
  const content = Object.fromEntries(
    Object.entries(CONTENT_DEFAULTS).map(([key, defaults]) => [key, normalizeContent(key, { ...defaults, ...(saved[key] || {}) })])
  );
  res.set('Cache-Control', 'no-cache');
  res.json({ success: true, content });
}

export async function adminList(_req, res) {
  const docs = await SiteContent.find().lean();
  const saved = Object.fromEntries(docs.map((d) => [d.key, d]));
  const items = Object.entries(CONTENT_DEFAULTS).map(([key, defaults]) => ({
    key,
    data: normalizeContent(key, { ...defaults, ...(saved[key]?.data || {}) }),
    updatedAt: saved[key]?.updatedAt || null,
  }));
  res.json({ success: true, schema: publicSchema(), items });
}

export async function upsert(req, res) {
  const block = schemaFor(req.params.key);
  if (!block) throw new AppError('Unknown content block', 404);
  // Fields left out of the request keep their current value.
  const current = await SiteContent.findOne({ key: req.params.key }).lean();
  const base = { ...CONTENT_DEFAULTS[req.params.key], ...(current?.data || {}) };
  const { data, errors } = sanitizeContent(req.params.key, { ...base, ...req.body.data });
  if (errors) throw new AppError('Please check the highlighted fields', 422, errors);
  const doc = await SiteContent.findOneAndUpdate(
    { key: req.params.key },
    { data, label: block.label },
    { upsert: true, new: true, runValidators: true }
  );
  res.json({ success: true, item: doc });
}
