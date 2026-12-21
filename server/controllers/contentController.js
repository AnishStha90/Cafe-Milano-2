import SiteContent from '../models/SiteContent.js';

export async function listPublic(_req, res) {
  const docs = await SiteContent.find().lean();
  res.json({ success: true, content: Object.fromEntries(docs.map((d) => [d.key, d.data])) });
}

export async function adminList(_req, res) {
  const docs = await SiteContent.find().sort({ key: 1 }).lean();
  res.json({ success: true, items: docs });
}

export async function upsert(req, res) {
  const doc = await SiteContent.findOneAndUpdate(
    { key: req.params.key },
    { data: req.body.data, ...(req.body.label && { label: req.body.label }) },
    { upsert: true, new: true, runValidators: true }
  );
  res.json({ success: true, item: doc });
}
