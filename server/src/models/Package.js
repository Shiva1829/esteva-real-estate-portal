const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: String,
    price: { type: Number, required: true, default: 0 },
    durationInDays: { type: Number, required: true, default: 30 },
    listingLimit: { type: Number, required: true, default: 2 },
    featuredListingLimit: { type: Number, required: true, default: 0 },
    photoLimitPerListing: { type: Number, default: 5 },
    priorityRanking: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
