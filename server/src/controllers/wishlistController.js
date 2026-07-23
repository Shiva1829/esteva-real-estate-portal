const asyncHandler = require('express-async-handler');
const Wishlist = require('../models/Wishlist');
const Property = require('../models/Property');
const AppError = require('../utils/AppError');

// @desc Add property to wishlist
// @route POST /api/wishlist/:propertyId
exports.addToWishlist = asyncHandler(async (req, res, next) => {
  const property = await Property.findById(req.params.propertyId);
  if (!property) return next(new AppError('Property not found.', 404));

  const existing = await Wishlist.findOne({ user: req.user._id, property: property._id });
  if (existing) return next(new AppError('Property already in your wishlist.', 400));

  await Wishlist.create({ user: req.user._id, property: property._id });
  property.savedCount += 1;
  await property.save();

  res.status(201).json({ success: true, message: 'Added to wishlist.' });
});

// @desc Remove property from wishlist
// @route DELETE /api/wishlist/:propertyId
exports.removeFromWishlist = asyncHandler(async (req, res, next) => {
  const removed = await Wishlist.findOneAndDelete({ user: req.user._id, property: req.params.propertyId });
  if (removed) {
    await Property.findByIdAndUpdate(req.params.propertyId, { $inc: { savedCount: -1 } });
  }
  res.status(200).json({ success: true, message: 'Removed from wishlist.' });
});

// @desc Get logged-in user's wishlist
// @route GET /api/wishlist
exports.getMyWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id }).populate({
    path: 'property',
    select: 'title slug pricing location media status listingType propertyType',
  });
  res.status(200).json({ success: true, results: items.length, wishlist: items });
});
