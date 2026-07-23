const asyncHandler = require('express-async-handler');
const Property = require('../models/Property');
const Package = require('../models/Package');
const AppError = require('../utils/AppError');
const { ROLES } = require('../config/constants');

/**
 * Enforces the listing limit tied to a user's active subscription package
 * before allowing a new property to be created. Super admins are exempt.
 * Users without an active subscription fall back to a default free-tier
 * limit of 2 listings (matches the SRS "Free Package").
 */
const checkListingLimit = asyncHandler(async (req, res, next) => {
  if (req.user.role === ROLES.SUPER_ADMIN) return next();

  const activeCount = await Property.countDocuments({
    postedBy: req.user._id,
    status: { $nin: ['rejected', 'expired'] },
  });

  let limit = 2; // default free tier
  const sub = req.user.activeSubscription;

  if (sub && sub.package && sub.endDate && new Date(sub.endDate) > new Date()) {
    const pkg = await Package.findById(sub.package);
    if (pkg) limit = pkg.listingLimit;
  }

  if (limit !== -1 && activeCount >= limit) {
    return next(
      new AppError(
        `You have reached your listing limit (${limit}). Upgrade your package to add more properties.`,
        403
      )
    );
  }

  next();
});

module.exports = { checkListingLimit };
