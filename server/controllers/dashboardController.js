import Product from '../models/Product.js';
import GalleryItem from '../models/GalleryItem.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import BusinessEnquiry from '../models/BusinessEnquiry.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import LaunchNotification from '../models/LaunchNotification.js';

export async function overview(_req, res) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [products, gallery, contactNew, businessNew, contactTotal, businessTotal, newsletter, launch, launchWeek, recentContact, recentBusiness, byCategory] =
    await Promise.all([
      Product.countDocuments(),
      GalleryItem.countDocuments(),
      ContactEnquiry.countDocuments({ status: 'new' }),
      BusinessEnquiry.countDocuments({ status: 'new' }),
      ContactEnquiry.countDocuments(),
      BusinessEnquiry.countDocuments(),
      NewsletterSubscriber.countDocuments({ status: 'subscribed' }),
      LaunchNotification.countDocuments(),
      LaunchNotification.countDocuments({ createdAt: { $gte: weekAgo } }),
      ContactEnquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
      BusinessEnquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
      BusinessEnquiry.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

  const recent = [
    ...recentContact.map((e) => ({ ...e, type: 'contact', category: 'general' })),
    ...recentBusiness.map((e) => ({ ...e, type: 'business' })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  res.json({
    success: true,
    stats: {
      products,
      gallery,
      newEnquiries: contactNew + businessNew,
      totalEnquiries: contactTotal + businessTotal,
      newsletter,
      launch,
      launchWeek,
    },
    businessByCategory: Object.fromEntries(byCategory.map((c) => [c._id, c.count])),
    recent,
  });
}
