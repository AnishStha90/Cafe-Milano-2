import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = ['new', 'in-progress', 'resolved', 'archived'];

const contactEnquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    businessName: { type: String, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 30 },
    subject: { type: String, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new' },
    notes: { type: String, trim: true, maxlength: 2000 },
    source: { type: String, default: 'website' },
    ip: { type: String, select: false },
  },
  { timestamps: true }
);

contactEnquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('ContactEnquiry', contactEnquirySchema);
