const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const AppError = require('../utils/AppError');

// @desc Create a review for an agent, builder or project
// @route POST /api/reviews
exports.createReview = asyncHandler(async (req, res) => {
  const review = await Review.create({ ...req.body, reviewer: req.user._id });
  res.status(201).json({ success: true, review });
});

// @desc Get reviews for a target (agent/builder/project)
// @route GET /api/reviews?targetType=agent&targetUser=<id>
exports.getReviews = asyncHandler(async (req, res, next) => {
  const filter = {};
  if (req.query.targetUser) filter.targetUser = req.query.targetUser;
  if (req.query.targetProperty) filter.targetProperty = req.query.targetProperty;
  if (req.query.targetType) filter.targetType = req.query.targetType;

  const reviews = await Review.find(filter).populate('reviewer', 'name profilePhoto').sort('-createdAt');
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  res.status(200).json({ success: true, results: reviews.length, avgRating, reviews });
});

// @desc Delete a review (owner of review or admin)
// @route DELETE /api/reviews/:id
exports.deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));
  if (review.reviewer.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
    return next(new AppError('Not authorized to delete this review.', 403));
  }
  await review.deleteOne();
  res.status(200).json({ success: true, message: 'Review deleted.' });
});
