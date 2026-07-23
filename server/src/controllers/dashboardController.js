const asyncHandler = require('express-async-handler');
const { Parser } = require('json2csv');
const User = require('../models/User');
const Property = require('../models/Property');
const Lead = require('../models/Lead');
const { ROLES, PROPERTY_STATUS } = require('../config/constants');

// @desc Admin dashboard summary + analytics
// @route GET /api/dashboard/admin
exports.getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers, totalOwners, totalAgents, totalBuilders, totalActive, totalPending,
    totalFeatured, totalEnquiries, dailyListings, monthlyListings, userGrowth,
    popularLocations, mostViewed,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: ROLES.OWNER }),
    User.countDocuments({ role: ROLES.AGENT }),
    User.countDocuments({ role: ROLES.BUILDER }),
    Property.countDocuments({ status: PROPERTY_STATUS.ACTIVE }),
    Property.countDocuments({ status: PROPERTY_STATUS.PENDING }),
    Property.countDocuments({ isFeatured: true }),
    Lead.countDocuments(),
    Property.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Property.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Property.aggregate([
      { $match: { status: PROPERTY_STATUS.ACTIVE } },
      { $group: { _id: '$location.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Property.find({ status: PROPERTY_STATUS.ACTIVE }).sort('-views').limit(10).select('title views slug'),
  ]);

  // Revenue report: sum of prices of all packages currently subscribed to
  const revenueAgg = await User.aggregate([
    { $match: { 'activeSubscription.package': { $ne: null } } },
    {
      $lookup: {
        from: 'packages',
        localField: 'activeSubscription.package',
        foreignField: '_id',
        as: 'pkg',
      },
    },
    { $unwind: '$pkg' },
    { $group: { _id: null, totalRevenue: { $sum: '$pkg.price' }, subscriptions: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    summary: {
      totalUsers,
      totalOwners,
      totalAgents,
      totalBuilders,
      totalActiveProperties: totalActive,
      totalPendingProperties: totalPending,
      totalFeaturedProperties: totalFeatured,
      totalEnquiries,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalSubscriptions: revenueAgg[0]?.subscriptions || 0,
    },
    analytics: {
      dailyListings,
      monthlyListings,
      userGrowth,
      popularLocations,
      mostViewed,
    },
  });
});

// @desc Owner/Agent/Builder dashboard summary
// @route GET /api/dashboard/me
exports.getMyDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [total, active, pending, rejected, sold, rented, leadsCount, newLeads] = await Promise.all([
    Property.countDocuments({ postedBy: userId }),
    Property.countDocuments({ postedBy: userId, status: PROPERTY_STATUS.ACTIVE }),
    Property.countDocuments({ postedBy: userId, status: PROPERTY_STATUS.PENDING }),
    Property.countDocuments({ postedBy: userId, status: PROPERTY_STATUS.REJECTED }),
    Property.countDocuments({ postedBy: userId, status: PROPERTY_STATUS.SOLD }),
    Property.countDocuments({ postedBy: userId, status: PROPERTY_STATUS.RENTED }),
    Lead.countDocuments({ propertyOwner: userId }),
    Lead.countDocuments({ propertyOwner: userId, status: 'new' }),
  ]);

  const totalViewsAgg = await Property.aggregate([
    { $match: { postedBy: userId } },
    { $group: { _id: null, totalViews: { $sum: '$views' } } },
  ]);

  res.status(200).json({
    success: true,
    summary: {
      totalListings: total,
      activeListings: active,
      pendingListings: pending,
      rejectedListings: rejected,
      soldListings: sold,
      rentedListings: rented,
      totalLeads: leadsCount,
      newLeads,
      totalViews: totalViewsAgg[0]?.totalViews || 0,
      subscription: req.user.activeSubscription,
    },
  });
});

// @desc Admin: export reports as CSV
// @route GET /api/dashboard/reports/export?type=users|properties|leads
exports.exportReport = asyncHandler(async (req, res, next) => {
  const { type } = req.query;
  let data = [];
  let fields = [];

  if (type === 'users') {
    data = await User.find().select('name email mobile role city isVerified isActive createdAt').lean();
    fields = ['name', 'email', 'mobile', 'role', 'city', 'isVerified', 'isActive', 'createdAt'];
  } else if (type === 'properties') {
    data = await Property.find()
      .select('title category propertyType listingType status views createdAt location.city pricing.expectedPrice')
      .lean();
    fields = ['title', 'category', 'propertyType', 'listingType', 'status', 'views', 'createdAt', 'location.city', 'pricing.expectedPrice'];
  } else if (type === 'leads') {
    data = await Lead.find().select('name mobile email status createdAt').lean();
    fields = ['name', 'mobile', 'email', 'status', 'createdAt'];
  } else {
    return res.status(400).json({ success: false, message: 'Invalid report type.' });
  }

  const parser = new Parser({ fields });
  const csv = parser.parse(data);

  res.header('Content-Type', 'text/csv');
  res.attachment(`${type}-report-${Date.now()}.csv`);
  res.send(csv);
});
