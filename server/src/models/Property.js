const mongoose = require('mongoose');
const slugify = require('slugify');
const { PROPERTY_STATUS, LISTING_TYPE, PROPERTY_CATEGORY } = require('../config/constants');

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Property title is required'], trim: true, maxlength: 150 },
    slug: { type: String, unique: true },
    description: { type: String, maxlength: 5000 },

    category: { type: String, enum: Object.values(PROPERTY_CATEGORY), required: true },
    propertyType: { type: String, required: true },
    listingType: { type: String, enum: Object.values(LISTING_TYPE), required: true },

    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    postedByRole: { type: String, required: true },

    location: {
      state: { type: String, required: true },
      district: { type: String, required: true },
      city: { type: String, required: true },
      area: String,
      landmark: String,
      fullAddress: String,
      geo: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] },
      },
    },

    specifications: {
      bhkType: String,
      bedrooms: Number,
      bathrooms: Number,
      balconies: Number,
      floorNumber: Number,
      totalFloors: Number,
      furnishing: String,
      builtUpArea: Number,
      carpetArea: Number,
      plotArea: Number,
      areaUnit: { type: String, default: 'sqft' },
      ageOfProperty: String,
      facing: String,
    },

    pricing: {
      expectedPrice: Number,
      isNegotiable: { type: Boolean, default: false },
      maintenanceCharges: Number,
      bookingAmount: Number,
      monthlyRent: Number,
      depositAmount: Number,
      pricePerUnit: Number,
    },

    media: {
      images: [
        {
          url: String,
          isPrimary: { type: Boolean, default: false },
        },
      ],
      videos: [String],
      floorPlans: [String],
      brochure: String,
      virtualTourUrl: String, // 360°/Matterport/panorama embed link
    },

    amenities: [String],

    status: {
      type: String,
      enum: Object.values(PROPERTY_STATUS),
      default: PROPERTY_STATUS.PENDING,
    },
    rejectionReason: String,
    approvedAt: Date,
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    isFeatured: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    featuredUntil: Date,

    views: { type: Number, default: 0 },
    savedCount: { type: Number, default: 0 },

    expiresAt: Date,
  },
  { timestamps: true }
);

propertySchema.index({ title: 'text', description: 'text', 'location.city': 'text', 'location.area': 'text' });
propertySchema.index({ 'location.geo': '2dsphere' });
propertySchema.index({ status: 1, listingType: 1, category: 1 });
propertySchema.index({ 'location.city': 1, propertyType: 1 });
propertySchema.index({ 'pricing.expectedPrice': 1 });
propertySchema.index({ isFeatured: -1, createdAt: -1 });
propertySchema.index({ postedBy: 1 });

propertySchema.pre('validate', function (next) {
  if (this.title && (this.isModified('title') || !this.slug)) {
    this.slug = `${slugify(this.title, { lower: true, strict: true })}-${Math.random()
      .toString(36)
      .substring(2, 8)}`;
  }
  next();
});

module.exports = mongoose.model('Property', propertySchema);