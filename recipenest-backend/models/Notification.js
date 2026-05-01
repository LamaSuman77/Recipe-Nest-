const mongoose = require('mongoose');

// Stores user notifications with automatic cleanup after seven days.
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['membership_approved', 'membership_rejected', 'review_approved', 'review_rejected', 'new_request'],
    required: true
  },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  relatedId: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 604800 });

module.exports = mongoose.model('Notification', notificationSchema);
