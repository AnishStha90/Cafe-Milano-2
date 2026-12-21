import mongoose from 'mongoose';

export const GALLERY_CATEGORIES = ['Coffee', 'Products', 'Brewing', 'Brand', 'Experience Center'];

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    caption: { type: String, trim: true, maxlength: 400 },
    alt: { type: String, required: true, trim: true, maxlength: 200 },
    image: { type: String, required: true, trim: true },
    category: { type: String, enum: GALLERY_CATEGORIES, required: true },
    // Layout hint for the asymmetric gallery: tall, wide or square.
    layout: { type: String, enum: ['square', 'tall', 'wide'], default: 'square' },
    isDemo: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

galleryItemSchema.index({ isPublished: 1, category: 1, order: 1 });

export default mongoose.model('GalleryItem', galleryItemSchema);
