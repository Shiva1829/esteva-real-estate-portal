const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');

// @desc Admin: list all users, optional ?role= filter
// @route GET /api/users
exports.getUsers = asyncHandler(async (req, res) => {
  const features = new APIFeatures(User.find(), req.query)
    .filter()
    .search(['name', 'email', 'mobile'])
    .sort()
    .limitFields()
    .paginate();

  const users = await features.query;
  const total = await User.countDocuments(req.query.role ? { role: req.query.role } : {});

  res.status(200).json({ success: true, results: users.length, total, users });
});

// @desc Admin: get single user
// @route GET /api/users/:id
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ success: true, user });
});

// @desc Admin: create a user (e.g. add owner/agent manually)
// @route POST /api/users
exports.createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);
  res.status(201).json({ success: true, user: user.toSafeObject() });
});

// @desc Admin: update any user (role, verification, activation, profile fields)
// @route PUT /api/users/:id
exports.updateUser = asyncHandler(async (req, res, next) => {
  const disallowed = ['password'];
  disallowed.forEach((f) => delete req.body[f]);

  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ success: true, user });
});

// @desc Admin: activate/deactivate a user account
// @route PATCH /api/users/:id/activation
exports.toggleActivation = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, user });
});

// @desc Admin: verify owner/agent/builder profile
// @route PATCH /api/users/:id/verify
exports.verifyUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ success: true, user });
});

// @desc Admin: delete a user
// @route DELETE /api/users/:id
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ success: true, message: 'User deleted successfully.' });
});

// @desc Logged-in user updates their own profile
// @route PUT /api/users/me/profile
exports.updateMyProfile = asyncHandler(async (req, res, next) => {
  const allowedFields = [
    'name', 'whatsappNumber', 'address', 'city', 'agentProfile', 'builderProfile',
  ];
  const updates = {};
  allowedFields.forEach((f) => {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  });

  if (req.file) {
    updates.profilePhoto = `${req.protocol}://${req.get('host')}/uploads/avatars/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, user: user.toSafeObject() });
});

// @desc Logged-in user changes their own password
// @route PATCH /api/users/me/password
exports.changeMyPassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }
  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully.' });
});

// @desc Public: list verified agents (with filters)
// @route GET /api/users/agents
exports.getPublicAgents = asyncHandler(async (req, res) => {
  const filter = { role: 'agent', isVerified: true, isActive: true };
  if (req.query.city) filter['agentProfile.serviceLocations'] = req.query.city;

  const agents = await User.find(filter).select('name email mobile agentProfile profilePhoto city');
  res.status(200).json({ success: true, results: agents.length, agents });
});

// @desc Public: list verified builders
// @route GET /api/users/builders
exports.getPublicBuilders = asyncHandler(async (req, res) => {
  const builders = await User.find({ role: 'builder', isVerified: true, isActive: true }).select(
    'name builderProfile profilePhoto city'
  );
  res.status(200).json({ success: true, results: builders.length, builders });
});
