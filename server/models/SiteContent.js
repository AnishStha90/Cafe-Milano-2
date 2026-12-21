import mongoose from 'mongoose';

// Key/value store for editable website copy (hero, story, contact details...).
// Each document holds one content block, e.g. key "hero" with a data object.
const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, match: /^[a-z0-9-]+$/ },
    label: { type: String, trim: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('SiteContent', siteContentSchema);
