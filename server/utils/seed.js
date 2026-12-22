import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import GalleryItem from '../models/GalleryItem.js';
import SiteContent from '../models/SiteContent.js';
import { slugify } from './slugify.js';
import { demoGallery, demoProducts } from './seedData.js';
import { CONTENT_DEFAULTS, normalizeContent, schemaFor } from './contentSchema.js';

// Seeds demonstration content without touching data an admin already created.
// Pass --reset to remove existing demo items first.
async function seed() {
  await connectDB();
  const reset = process.argv.includes('--reset');
  if (reset) {
    await Product.deleteMany({ isDemo: true });
    await GalleryItem.deleteMany({ isDemo: true });
  }

  let created = 0;
  for (const p of demoProducts) {
    const slug = slugify(p.name);
    // eslint-disable-next-line no-await-in-loop
    const res = await Product.updateOne({ slug }, { $setOnInsert: { ...p, slug } }, { upsert: true });
    created += res.upsertedCount;
    // Demo products seeded before they had photos.
    // eslint-disable-next-line no-await-in-loop
    await Product.updateOne({ slug, isDemo: true, image: { $in: [null, ''] } }, { $set: { image: p.image } });
  }
  // Earlier versions seeded 3D renders; swap those demo items for the photo placeholders.
  await GalleryItem.deleteMany({ isDemo: true, image: /^\/media\/gallery\// });
  for (const item of demoGallery) {
    // eslint-disable-next-line no-await-in-loop
    const res = await GalleryItem.updateOne({ image: item.image }, { $setOnInsert: item }, { upsert: true });
    created += res.upsertedCount;
  }
  // Content: create missing blocks and add any new fields to existing ones,
  // without overwriting text an admin has already edited.
  for (const [key, defaults] of Object.entries(CONTENT_DEFAULTS)) {
    // eslint-disable-next-line no-await-in-loop
    const doc = await SiteContent.findOne({ key });
    if (!doc) {
      // eslint-disable-next-line no-await-in-loop
      await SiteContent.create({ key, label: schemaFor(key).label, data: defaults });
      created += 1;
    } else {
      const merged = normalizeContent(key, { ...defaults, ...doc.data });
      doc.data = merged;
      doc.markModified('data');
      // eslint-disable-next-line no-await-in-loop
      await doc.save();
    }
  }
  console.log(`Seed complete. ${created} new documents.`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
