import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import GalleryItem from '../models/GalleryItem.js';
import SiteContent from '../models/SiteContent.js';
import { slugify } from './slugify.js';
import { defaultContent, demoGallery, demoProducts } from './seedData.js';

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
  }
  for (const item of demoGallery) {
    // eslint-disable-next-line no-await-in-loop
    const res = await GalleryItem.updateOne({ image: item.image }, { $setOnInsert: item }, { upsert: true });
    created += res.upsertedCount;
  }
  for (const [key, value] of Object.entries(defaultContent)) {
    // eslint-disable-next-line no-await-in-loop
    const res = await SiteContent.updateOne({ key }, { $setOnInsert: { key, ...value } }, { upsert: true });
    created += res.upsertedCount;
  }
  console.log(`Seed complete. ${created} new documents.`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
