import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import LaunchNotification from '../models/LaunchNotification.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, paginate, parsePagination, toCsv } from '../utils/query.js';

export async function subscribeNewsletter(req, res) {
  const { email, name } = req.body;
  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    if (existing.status === 'unsubscribed') {
      existing.status = 'subscribed';
      await existing.save();
    }
    return res.json({ success: true, message: 'You are on the list. Thank you!' });
  }
  await NewsletterSubscriber.create({ email, name });
  return res.status(201).json({ success: true, message: 'Welcome to the Cafe Milano circle.' });
}

export async function joinLaunchList(req, res) {
  const { email, name, interests } = req.body;
  await LaunchNotification.findOneAndUpdate(
    { email },
    { $setOnInsert: { email }, $set: { ...(name && { name }) }, ...(interests?.length && { $addToSet: { interests: { $each: interests } } }) },
    { upsert: true, new: true, runValidators: true }
  );
  res.status(201).json({ success: true, message: "You're on the list. We'll let you know before the doors open." });
}

const modelFor = (type) => {
  if (type === 'newsletter') return NewsletterSubscriber;
  if (type === 'launch') return LaunchNotification;
  throw new AppError('Unknown list', 400);
};

export async function adminList(req, res) {
  const Model = modelFor(req.params.list);
  const filter = {};
  if (req.query.q) filter.email = new RegExp(escapeRegex(req.query.q), 'i');
  if (req.query.status && req.params.list === 'newsletter') filter.status = req.query.status;
  const result = await paginate(Model, filter, parsePagination(req.query, { defaultLimit: 50 }));
  res.json({ success: true, ...result });
}

export async function update(req, res) {
  const Model = modelFor(req.params.list);
  const allowed = req.params.list === 'newsletter' ? ['status'] : ['notified'];
  const updates = Object.fromEntries(allowed.filter((k) => k in req.body).map((k) => [k, req.body[k]]));
  const item = await Model.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!item) throw new AppError('Subscriber not found', 404);
  res.json({ success: true, item });
}

export async function remove(req, res) {
  const Model = modelFor(req.params.list);
  const item = await Model.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Subscriber not found', 404);
  res.json({ success: true });
}

export async function exportCsv(req, res) {
  const Model = modelFor(req.params.list);
  const rows = await Model.find().sort({ createdAt: -1 }).lean();
  const columns = [
    { label: 'Email', value: 'email' },
    { label: 'Name', value: 'name' },
    { label: 'Joined', value: 'createdAt' },
    req.params.list === 'newsletter'
      ? { label: 'Status', value: 'status' }
      : { label: 'Interests', value: (r) => (r.interests || []).join('; ') },
  ];
  res.type('text/csv').attachment(`${req.params.list}-subscribers.csv`).send(toCsv(rows, columns));
}
