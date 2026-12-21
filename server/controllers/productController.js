import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { slugify } from '../utils/slugify.js';
import { escapeRegex, paginate, parsePagination } from '../utils/query.js';

async function uniqueSlug(name, ignoreId) {
  const base = slugify(name) || 'coffee';
  let slug = base;
  let n = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Product.exists({ slug, ...(ignoreId && { _id: { $ne: ignoreId } }) })) slug = `${base}-${n++}`;
  return slug;
}

// Public
export async function listPublished(req, res) {
  const filter = { isPublished: true };
  if (req.query.featured === 'true') filter.isFeatured = true;
  const products = await Product.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, products });
}

export async function getBySlug(req, res) {
  const product = await Product.findOne({ slug: req.params.slug, isPublished: true }).lean();
  if (!product) throw new AppError('Product not found', 404);
  const related = await Product.find({ isPublished: true, _id: { $ne: product._id } }).sort({ order: 1 }).limit(3).lean();
  res.json({ success: true, product, related });
}

// Admin
export async function adminList(req, res) {
  const filter = {};
  if (req.query.q) filter.name = new RegExp(escapeRegex(req.query.q), 'i');
  const result = await paginate(Product, filter, parsePagination(req.query, { defaultLimit: 50 }), { order: 1, createdAt: -1 });
  res.json({ success: true, ...result });
}

export async function create(req, res) {
  const product = await Product.create({ ...req.body, slug: await uniqueSlug(req.body.name) });
  res.status(201).json({ success: true, product });
}

export async function update(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  if (req.body.name && req.body.name !== product.name) product.slug = await uniqueSlug(req.body.name, product._id);
  delete req.body.slug;
  product.set(req.body);
  await product.save();
  res.json({ success: true, product });
}

export async function remove(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true });
}
