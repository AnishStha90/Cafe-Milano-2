import GalleryItem, { GALLERY_CATEGORIES } from '../models/GalleryItem.js';
import { AppError } from '../utils/AppError.js';
import { paginate, parsePagination } from '../utils/query.js';

export async function listPublished(req, res) {
  const filter = { isPublished: true };
  if (req.query.category && GALLERY_CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  const items = await GalleryItem.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, items, categories: GALLERY_CATEGORIES });
}

export async function adminList(req, res) {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  const result = await paginate(GalleryItem, filter, parsePagination(req.query, { defaultLimit: 60 }), { order: 1, createdAt: -1 });
  res.json({ success: true, ...result, categories: GALLERY_CATEGORIES });
}

export async function create(req, res) {
  const item = await GalleryItem.create(req.body);
  res.status(201).json({ success: true, item });
}

export async function update(req, res) {
  const item = await GalleryItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) throw new AppError('Gallery item not found', 404);
  res.json({ success: true, item });
}

export async function remove(req, res) {
  const item = await GalleryItem.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Gallery item not found', 404);
  res.json({ success: true });
}
