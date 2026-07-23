const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['agent', 'builder', 'project'], required: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    targetProperty: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    rating: { type: Number, min: 1, max: 5, required: true },
    message: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

reviewSchema.index({ targetUser: 1 });
reviewSchema.index({ targetProperty: 1 });

module.exports = mongoose.model('Review', reviewSchema);
