const mongoose = require('mongoose');
const { NOTIFICATION_EVENTS } = require('../config/constants');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: String, enum: Object.values(NOTIFICATION_EVENTS), required: true },
    title: String,
    message: String,
    link: String,
    isRead: { type: Boolean, default: false },
    channel: { type: [String], default: ['in_app'] },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
