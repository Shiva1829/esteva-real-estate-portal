const mongoose = require('mongoose');
const { LEAD_STATUS } = require('../config/constants');

const leadSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    propertyOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null if guest enquiry

    name: { type: String, required: true },
    mobile: { type: String, required: true },
    email: String,
    message: { type: String, maxlength: 1000 },

    source: { type: String, enum: ['form', 'call', 'whatsapp'], default: 'form' },
    status: { type: String, enum: Object.values(LEAD_STATUS), default: LEAD_STATUS.NEW },
    followUpNotes: [
      {
        note: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

leadSchema.index({ propertyOwner: 1, status: 1 });
leadSchema.index({ property: 1 });
leadSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);
