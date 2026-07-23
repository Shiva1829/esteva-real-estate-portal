const mongoose = require('mongoose');

const advertisementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    placement: {
      type: String,
      enum: ['homepage_banner', 'city_page', 'property_page'],
      required: true,
    },
    image: { type: String, required: true },
    link: String,
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    clicks: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
  },
  { timestamps: true }
);

advertisementSchema.index({ placement: 1, isActive: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('Advertisement', advertisementSchema);
