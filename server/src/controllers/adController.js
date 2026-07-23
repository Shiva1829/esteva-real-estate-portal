const asyncHandler = require('express-async-handler');
const Advertisement = require('../models/Advertisement');
const AppError = require('../utils/AppError');

// @desc Public: get active ads for a placement
// @route GET /api/ads?placement=homepage_banner
exports.getActiveAds = asyncHandler(async (req, res) => {
  const now = new Date();
  const filter = {
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  };
  if (req.query.placement) filter.placement = req.query.placement;

  const ads = await Advertisement.find(filter);
  // fire-and-forget impression tracking
  Advertisement.updateMany(filter, { $inc: { impressions: 1 } }).catch(() => {});

  res.status(200).json({ success: true, ads });
});

exports.trackClick = asyncHandler(async (req, res, next) => {
  const ad = await Advertisement.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } }, { new: true });
  if (!ad) return next(new AppError('Advertisement not found.', 404));
  res.status(200).json({ success: true });
});

// ---------- Admin CRUD ----------
exports.getAllAds = asyncHandler(async (req, res) => {
  const ads = await Advertisement.find().sort('-createdAt');
  res.status(200).json({ success: true, ads });
});

exports.createAd = asyncHandler(async (req, res) => {
  const image = req.file ? `${req.protocol}://${req.get('host')}/uploads/properties/${req.file.filename}` : req.body.image;
  const ad = await Advertisement.create({ ...req.body, image });
  res.status(201).json({ success: true, ad });
});

exports.updateAd = asyncHandler(async (req, res, next) => {
  const ad = await Advertisement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!ad) return next(new AppError('Advertisement not found.', 404));
  res.status(200).json({ success: true, ad });
});

exports.deleteAd = asyncHandler(async (req, res, next) => {
  const ad = await Advertisement.findByIdAndDelete(req.params.id);
  if (!ad) return next(new AppError('Advertisement not found.', 404));
  res.status(200).json({ success: true, message: 'Advertisement deleted.' });
});
