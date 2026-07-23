const asyncHandler = require('express-async-handler');
const Property = require('../models/Property');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');
const { PROPERTY_STATUS, ROLES, NOTIFICATION_EVENTS } = require('../config/constants');

const buildFileUrl = (req, file, subfolder = 'properties') => `${req.protocol}://${req.get('host')}/uploads/${subfolder}/${file.filename}`;

// @desc Create a new property listing (status starts as 'pending')
// @route POST /api/properties
exports.createProperty = asyncHandler(async (req, res, next) => {
  const body = { ...req.body };
  if (typeof body.location === 'string') body.location = JSON.parse(body.location);
  if (typeof body.specifications === 'string') body.specifications = JSON.parse(body.specifications);
  if (typeof body.pricing === 'string') body.pricing = JSON.parse(body.pricing);
  if (typeof body.amenities === 'string') body.amenities = JSON.parse(body.amenities);

  const images = (req.files?.images || []).map((file, idx) => ({
    url: buildFileUrl(req, file),
    isPrimary: idx === 0,
  }));
  const videos = (req.files?.videos || []).map((file) => buildFileUrl(req, file));
  const brochure = req.files?.brochure?.[0] ? buildFileUrl(req, req.files.brochure[0], 'brochures') : undefined;

  const property = await Property.create({
    ...body,
    postedBy: req.user._id,
    postedByRole: req.user.role,
    status: PROPERTY_STATUS.PENDING,
    media: { images, videos, brochure, virtualTourUrl: body.virtualTourUrl || undefined },
  });

  res.status(201).json({ success: true, property });
});

// @desc Public property search & listing with advanced filters
// @route GET /api/properties
exports.getProperties = asyncHandler(async (req, res) => {
  const baseQuery = Property.find({ status: PROPERTY_STATUS.ACTIVE }).populate(
    'postedBy',
    'name mobile whatsappNumber profilePhoto role agentProfile builderProfile isVerified'
  );

  const queryString = { ...req.query };

  const mapped = {};
  if (queryString.city) mapped['location.city'] = queryString.city;
  if (queryString.state) mapped['location.state'] = queryString.state;
  if (queryString.propertyType) mapped.propertyType = queryString.propertyType;
  if (queryString.category) mapped.category = queryString.category;
  if (queryString.listingType) mapped.listingType = queryString.listingType;
  if (queryString.furnishing) mapped['specifications.furnishing'] = queryString.furnishing;
  if (queryString.bhk) mapped['specifications.bhkType'] = queryString.bhk;
  if (queryString.postedByRole) mapped.postedByRole = queryString.postedByRole;
  if (queryString.minPrice || queryString.maxPrice) {
    mapped['pricing.expectedPrice'] = {};
    if (queryString.minPrice) mapped['pricing.expectedPrice'].$gte = Number(queryString.minPrice);
    if (queryString.maxPrice) mapped['pricing.expectedPrice'].$lte = Number(queryString.maxPrice);
  }
  if (queryString.minArea || queryString.maxArea) {
    mapped['specifications.builtUpArea'] = {};
    if (queryString.minArea) mapped['specifications.builtUpArea'].$gte = Number(queryString.minArea);
    if (queryString.maxArea) mapped['specifications.builtUpArea'].$lte = Number(queryString.maxArea);
  }
  if (queryString.amenities) {
    const list = queryString.amenities.split(',');
    mapped.amenities = { $all: list };
  }

  let mongoQuery = baseQuery.find(mapped);

  if (queryString.keyword) {
    const regex = new RegExp(queryString.keyword, 'i');
    mongoQuery = mongoQuery.find({
      $or: [{ title: regex }, { 'location.city': regex }, { 'location.area': regex }, { description: regex }],
    });
  }

  const sortMap = {
    latest: '-createdAt',
    price_low: 'pricing.expectedPrice',
    price_high: '-pricing.expectedPrice',
    popular: '-views',
  };
  mongoQuery = mongoQuery.sort(sortMap[queryString.sort] || '-isFeatured -createdAt');

  const page = Number(queryString.page) || 1;
  const limit = Number(queryString.limit) || 12;
  const skip = (page - 1) * limit;

  const [properties, total] = await Promise.all([
    mongoQuery.clone().skip(skip).limit(limit),
    Property.countDocuments({ status: PROPERTY_STATUS.ACTIVE, ...mapped }),
  ]);

  res.status(200).json({
    success: true,
    results: properties.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    properties,
  });
});

// @desc Get single property by slug (public) - increments view count
// @route GET /api/properties/:slug
exports.getPropertyBySlug = asyncHandler(async (req, res, next) => {
  const property = await Property.findOneAndUpdate(
    { slug: req.params.slug },
    { $inc: { views: 1 } },
    { new: true }
  ).populate('postedBy', 'name mobile whatsappNumber email profilePhoto role agentProfile builderProfile isVerified');

  if (!property) return next(new AppError('Property not found.', 404));

  const similarProperties = await Property.find({
    status: PROPERTY_STATUS.ACTIVE,
    _id: { $ne: property._id },
    'location.city': property.location.city,
    category: property.category,
  }).limit(4);

  res.status(200).json({ success: true, property, similarProperties });
});

// @desc Get a single property by id (for owners/admin editing, any status)
// @route GET /api/properties/id/:id
exports.getPropertyById = asyncHandler(async (req, res, next) => {
  const property = await Property.findById(req.params.id).populate('postedBy', 'name mobile email role');
  if (!property) return next(new AppError('Property not found.', 404));

  const isOwnerOfListing = property.postedBy._id.toString() === req.user?._id?.toString();
  const isAdmin = req.user?.role === ROLES.SUPER_ADMIN;
  if (!isOwnerOfListing && !isAdmin) {
    return next(new AppError('You are not authorized to view this listing.', 403));
  }

  res.status(200).json({ success: true, property });
});

// @desc Get properties posted by the logged-in user
// @route GET /api/properties/my-listings
exports.getMyProperties = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Property.find({ postedBy: req.user._id }), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const properties = await features.query;
  const total = await Property.countDocuments({ postedBy: req.user._id });

  res.status(200).json({ success: true, results: properties.length, total, properties });
});

// @desc Update a property (owner or admin)
// @route PUT /api/properties/:id
exports.updateProperty = asyncHandler(async (req, res, next) => {
  const property = await Property.findById(req.params.id);
  if (!property) return next(new AppError('Property not found.', 404));

  const isOwner = property.postedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.SUPER_ADMIN;
  if (!isOwner && !isAdmin) return next(new AppError('You are not authorized to update this listing.', 403));

  const body = { ...req.body };
  ['location', 'specifications', 'pricing', 'amenities'].forEach((key) => {
    if (typeof body[key] === 'string') {
      try {
        body[key] = JSON.parse(body[key]);
      } catch (e) {
        /* keep as-is */
      }
    }
  });

  if (!isAdmin) body.status = PROPERTY_STATUS.PENDING;

  let newImagesToAdd;
  if (req.files?.images?.length) {
    newImagesToAdd = req.files.images.map((file, idx) => ({
      url: buildFileUrl(req, file),
      isPrimary: property.media.images.length === 0 && idx === 0,
    }));
  }
  let newVideosToAdd;
  if (req.files?.videos?.length) {
    newVideosToAdd = req.files.videos.map((file) => buildFileUrl(req, file));
  }
  let newBrochure;
  if (req.files?.brochure?.[0]) {
    newBrochure = buildFileUrl(req, req.files.brochure[0], 'brochures');
  }
  const virtualTourUrl = body.virtualTourUrl;
  delete body.virtualTourUrl;

  Object.assign(property, body);
  if (newImagesToAdd) property.media.images = [...property.media.images, ...newImagesToAdd];
  if (newVideosToAdd) property.media.videos = [...(property.media.videos || []), ...newVideosToAdd];
  if (newBrochure) property.media.brochure = newBrochure;
  if (virtualTourUrl !== undefined) property.media.virtualTourUrl = virtualTourUrl;

  await property.save();

  res.status(200).json({ success: true, property });
});

// @desc Delete a property (owner or admin)
// @route DELETE /api/properties/:id
exports.deleteProperty = asyncHandler(async (req, res, next) => {
  const property = await Property.findById(req.params.id);
  if (!property) return next(new AppError('Property not found.', 404));

  const isOwner = property.postedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.SUPER_ADMIN;
  if (!isOwner && !isAdmin) return next(new AppError('You are not authorized to delete this listing.', 403));

  await property.deleteOne();
  res.status(200).json({ success: true, message: 'Property deleted successfully.' });
});

// @desc Admin: get all properties pending approval
// @route GET /api/properties/admin/pending
exports.getPendingProperties = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Property.find({ status: PROPERTY_STATUS.PENDING }).populate('postedBy', 'name email mobile role'),
    req.query
  )
    .sort()
    .paginate();

  const properties = await features.query;
  const total = await Property.countDocuments({ status: PROPERTY_STATUS.PENDING });

  res.status(200).json({ success: true, results: properties.length, total, properties });
});

// @desc Admin: approve or reject a property
// @route PATCH /api/properties/admin/:id/review
exports.reviewProperty = asyncHandler(async (req, res, next) => {
  const { decision, rejectionReason } = req.body;
  const property = await Property.findById(req.params.id);
  if (!property) return next(new AppError('Property not found.', 404));

  if (decision === 'approve') {
    property.status = PROPERTY_STATUS.ACTIVE;
    property.approvedAt = new Date();
    property.approvedBy = req.user._id;
    property.expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    await Notification.create({
      user: property.postedBy,
      event: NOTIFICATION_EVENTS.PROPERTY_APPROVED,
      title: 'Property Approved',
      message: `Your listing "${property.title}" has been approved and is now live.`,
      link: `/property/${property.slug}`,
    });
  } else if (decision === 'reject') {
    property.status = PROPERTY_STATUS.REJECTED;
    property.rejectionReason = rejectionReason || 'Did not meet listing guidelines.';
    await Notification.create({
      user: property.postedBy,
      event: NOTIFICATION_EVENTS.PROPERTY_REJECTED,
      title: 'Property Rejected',
      message: `Your listing "${property.title}" was rejected. Reason: ${property.rejectionReason}`,
    });
  } else {
    return next(new AppError('Invalid decision. Use "approve" or "reject".', 400));
  }

  await property.save();
  res.status(200).json({ success: true, property });
});

// @desc Admin: mark property as featured/premium/verified
// @route PATCH /api/properties/admin/:id/flags
exports.updatePropertyFlags = asyncHandler(async (req, res, next) => {
  const { isFeatured, isPremium, isVerified, featuredUntil } = req.body;
  const property = await Property.findById(req.params.id);
  if (!property) return next(new AppError('Property not found.', 404));

  if (isFeatured !== undefined) property.isFeatured = isFeatured;
  if (isPremium !== undefined) property.isPremium = isPremium;
  if (isVerified !== undefined) property.isVerified = isVerified;
  if (featuredUntil) property.featuredUntil = featuredUntil;

  await property.save();
  res.status(200).json({ success: true, property });
});

// @desc Update listing status manually (e.g. mark Sold / Rented) by owner
// @route PATCH /api/properties/:id/status
exports.markStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const allowed = [PROPERTY_STATUS.SOLD, PROPERTY_STATUS.RENTED, PROPERTY_STATUS.ACTIVE, PROPERTY_STATUS.EXPIRED];
  if (!allowed.includes(status)) return next(new AppError('Invalid status value.', 400));

  const property = await Property.findById(req.params.id);
  if (!property) return next(new AppError('Property not found.', 404));

  const isOwner = property.postedBy.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== ROLES.SUPER_ADMIN) {
    return next(new AppError('You are not authorized to update this listing.', 403));
  }

  property.status = status;
  await property.save();
  res.status(200).json({ success: true, property });
});

// @desc Homepage data: featured, latest, popular cities
// @route GET /api/properties/home/sections
exports.getHomeSections = asyncHandler(async (req, res) => {
  const [featured, latest, popularCities, topAgents] = await Promise.all([
    Property.find({ status: PROPERTY_STATUS.ACTIVE, isFeatured: true }).sort('-createdAt').limit(8),
    Property.find({ status: PROPERTY_STATUS.ACTIVE }).sort('-createdAt').limit(8),
    Property.aggregate([
      { $match: { status: PROPERTY_STATUS.ACTIVE } },
      { $group: { _id: '$location.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    require('../models/User').find({ role: ROLES.AGENT, isVerified: true }).limit(6).select('name agentProfile profilePhoto'),
  ]);

  res.status(200).json({ success: true, featured, latest, popularCities, topAgents });
});