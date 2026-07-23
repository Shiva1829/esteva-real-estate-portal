const asyncHandler = require('express-async-handler');
const Lead = require('../models/Lead');
const Property = require('../models/Property');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');
const { NOTIFICATION_EVENTS } = require('../config/constants');

// @desc Submit an enquiry for a property (public, guest or logged-in customer)
// @route POST /api/leads
exports.createLead = asyncHandler(async (req, res, next) => {
  const { propertyId, name, mobile, email, message, source } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) return next(new AppError('Property not found.', 404));

  const lead = await Lead.create({
    property: property._id,
    propertyOwner: property.postedBy,
    customer: req.user ? req.user._id : undefined,
    name,
    mobile,
    email,
    message,
    source: source || 'form',
  });

  await Notification.create({
    user: property.postedBy,
    event: NOTIFICATION_EVENTS.NEW_ENQUIRY,
    title: 'New Enquiry Received',
    message: `${name} enquired about "${property.title}".`,
    link: `/dashboard/leads`,
  });

  res.status(201).json({ success: true, lead });
});

// @desc Get leads for the logged-in owner/agent/builder
// @route GET /api/leads/my-leads
exports.getMyLeads = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Lead.find({ propertyOwner: req.user._id }).populate('property', 'title slug media.images'),
    req.query
  )
    .filter()
    .sort()
    .paginate();

  const leads = await features.query;
  const total = await Lead.countDocuments({ propertyOwner: req.user._id });

  res.status(200).json({ success: true, results: leads.length, total, leads });
});

// @desc Update lead status / add follow-up note
// @route PATCH /api/leads/:id
exports.updateLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return next(new AppError('Lead not found.', 404));

  if (lead.propertyOwner.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
    return next(new AppError('You are not authorized to update this lead.', 403));
  }

  if (req.body.status) lead.status = req.body.status;
  if (req.body.note) lead.followUpNotes.push({ note: req.body.note });

  await lead.save();
  res.status(200).json({ success: true, lead });
});

// @desc Admin: get all leads (with filters)
// @route GET /api/leads
exports.getAllLeads = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Lead.find().populate('property', 'title slug').populate('propertyOwner', 'name email role'),
    req.query
  )
    .filter()
    .sort()
    .paginate();

  const leads = await features.query;
  const total = await Lead.countDocuments();
  res.status(200).json({ success: true, results: leads.length, total, leads });
});
