import ContactEnquiry from '../models/ContactEnquiry.js';
import BusinessEnquiry, { BUSINESS_CATEGORIES } from '../models/BusinessEnquiry.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, paginate, parsePagination, toCsv } from '../utils/query.js';

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined && obj[k] !== '').map((k) => [k, obj[k]]));

// Public: one endpoint, routed to the right collection by category.
export async function submit(req, res) {
  const { category } = req.body;
  const base = pick(req.body, ['fullName', 'businessName', 'email', 'phone', 'message']);
  const meta = { ip: req.ip, source: req.body.source === 'experience-center' ? 'experience-center' : 'website' };

  if (BUSINESS_CATEGORIES.includes(category)) {
    await BusinessEnquiry.create({ ...base, ...meta, category, productInterest: req.body.productInterest });
  } else {
    await ContactEnquiry.create({ ...base, ...meta, subject: req.body.subject });
  }
  res.status(201).json({ success: true, message: 'Thank you. Our team will get back to you shortly.' });
}

const modelFor = (type) => {
  if (type === 'business') return BusinessEnquiry;
  if (type === 'contact') return ContactEnquiry;
  throw new AppError('Unknown enquiry type', 400);
};

export async function adminList(req, res) {
  const Model = modelFor(req.params.type);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category && req.params.type === 'business') filter.category = req.query.category;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { businessName: rx }, { message: rx }];
  }
  const result = await paginate(Model, filter, parsePagination(req.query));
  res.json({ success: true, ...result });
}

export async function updateStatus(req, res) {
  const Model = modelFor(req.params.type);
  const updates = pick(req.body, ['status', 'notes']);
  const item = await Model.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!item) throw new AppError('Enquiry not found', 404);
  res.json({ success: true, item });
}

export async function remove(req, res) {
  const Model = modelFor(req.params.type);
  const item = await Model.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Enquiry not found', 404);
  res.json({ success: true });
}

export async function exportCsv(req, res) {
  const Model = modelFor(req.params.type);
  const rows = await Model.find().sort({ createdAt: -1 }).lean();
  const columns = [
    { label: 'Date', value: 'createdAt' },
    { label: 'Name', value: 'fullName' },
    { label: 'Business', value: 'businessName' },
    { label: 'Email', value: 'email' },
    { label: 'Phone', value: 'phone' },
    ...(req.params.type === 'business' ? [{ label: 'Category', value: 'category' }] : []),
    { label: 'Status', value: 'status' },
    { label: 'Message', value: 'message' },
  ];
  res.type('text/csv').attachment(`${req.params.type}-enquiries.csv`).send(toCsv(rows, columns));
}
