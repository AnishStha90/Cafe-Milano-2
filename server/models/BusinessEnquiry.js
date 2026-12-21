import mongoose from 'mongoose';
import { ENQUIRY_STATUSES } from './ContactEnquiry.js';

export const BUSINESS_CATEGORIES = ['wholesale', 'distribution', 'retail', 'hospitality'];

const businessEnquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    businessName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 30 },
    category: { type: String, enum: BUSINESS_CATEGORIES, required: true },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    productInterest: { type: String, trim: true, maxlength: 120 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new' },
    notes: { type: String, trim: true, maxlength: 2000 },
    source: { type: String, default: 'website' },
    ip: { type: String, select: false },
  },
  { timestamps: true }
);

businessEnquirySchema.index({ status: 1, category: 1, createdAt: -1 });

export default mongoose.model('BusinessEnquiry', businessEnquirySchema);
