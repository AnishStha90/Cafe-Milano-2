import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, index: true },
    brand: { type: String, trim: true, default: 'Cafe Milano', maxlength: 80 },
    origin: { type: String, trim: true, maxlength: 120 },
    coffeeType: { type: String, trim: true, maxlength: 80 },
    roastLevel: { type: String, enum: ['Light', 'Medium-Light', 'Medium', 'Medium-Dark', 'Dark', ''], default: '' },
    tastingNotes: [{ type: String, trim: true, maxlength: 40 }],
    packaging: { type: String, trim: true, maxlength: 200 },
    tagline: { type: String, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 4000 },
    image: { type: String, trim: true },
    // Colour used for the 3D packaging model and product theming.
    accentColor: { type: String, default: '#E71917', match: /^#([0-9a-fA-F]{3}){1,2}$/ },
    // Prepared for future e-commerce.
    price: { type: Number, min: 0 },
    currency: { type: String, default: 'NPR' },
    sku: { type: String, trim: true },
    inStock: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre('validate', function setSlug() {
  if (!this.slug) this.slug = slugify(this.name);
});

productSchema.index({ isPublished: 1, order: 1 });

export default mongoose.model('Product', productSchema);
