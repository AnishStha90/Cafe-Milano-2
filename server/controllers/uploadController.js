import { AppError } from '../utils/AppError.js';

export function uploadImage(req, res) {
  if (!req.file) throw new AppError('Choose an image to upload', 400);
  res.status(201).json({ success: true, url: `/uploads/${req.file.filename}` });
}
