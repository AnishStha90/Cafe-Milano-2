import mongoose from 'mongoose';

const launchNotificationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, trim: true, maxlength: 100 },
    interests: [{ type: String, trim: true, maxlength: 60 }],
    notified: { type: Boolean, default: false },
    source: { type: String, default: 'experience-center' },
  },
  { timestamps: true }
);

export default mongoose.model('LaunchNotification', launchNotificationSchema);
