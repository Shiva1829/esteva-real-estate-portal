const asyncHandler = require('express-async-handler');
const Package = require('../models/Package');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// @desc Public: list active packages
// @route GET /api/packages
exports.getPackages = asyncHandler(async (req, res) => {
  const packages = await Package.find({ isActive: true }).sort('price');
  res.status(200).json({ success: true, packages });
});

// @desc Admin: list all packages (including inactive)
// @route GET /api/packages/admin
exports.getAllPackagesAdmin = asyncHandler(async (req, res) => {
  const packages = await Package.find().sort('price');
  res.status(200).json({ success: true, packages });
});

// @desc Admin: create a package
// @route POST /api/packages
exports.createPackage = asyncHandler(async (req, res) => {
  const pkg = await Package.create(req.body);
  res.status(201).json({ success: true, package: pkg });
});

// @desc Admin: update a package
// @route PUT /api/packages/:id
exports.updatePackage = asyncHandler(async (req, res, next) => {
  const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!pkg) return next(new AppError('Package not found.', 404));
  res.status(200).json({ success: true, package: pkg });
});

// @desc Admin: delete a package
// @route DELETE /api/packages/:id
exports.deletePackage = asyncHandler(async (req, res, next) => {
  const pkg = await Package.findByIdAndDelete(req.params.id);
  if (!pkg) return next(new AppError('Package not found.', 404));
  res.status(200).json({ success: true, message: 'Package deleted.' });
});

// @desc User subscribes to a package (payment integration point - currently marks active directly)
// @route POST /api/packages/:id/subscribe
exports.subscribeToPackage = asyncHandler(async (req, res, next) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg || !pkg.isActive) return next(new AppError('Package not available.', 404));

  // NOTE: integrate a real payment gateway (Razorpay/Stripe) here before marking active in production.
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + pkg.durationInDays * 24 * 60 * 60 * 1000);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      activeSubscription: {
        package: pkg._id,
        startDate,
        endDate,
        listingsUsed: 0,
        featuredUsed: 0,
      },
    },
    { new: true }
  );

  res.status(200).json({ success: true, user: user.toSafeObject() });
});
