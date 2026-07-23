const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/emailService');
const sendOTP = require('../utils/otpService');
const { ROLES } = require('../config/constants');

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: (Number(process.env.JWT_COOKIE_EXPIRES_DAYS) || 7) * 24 * 60 * 60 * 1000,
});

const sendAuthResponse = (user, statusCode, res) => {
  const token = generateToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());
  res.status(statusCode).json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
};

// @desc Register a new user (customer, owner, agent, builder)
// @route POST /api/auth/register
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, mobile, password, role, whatsappNumber, city } = req.body;

  const allowedSelfRegisterRoles = [ROLES.CUSTOMER, ROLES.OWNER, ROLES.AGENT, ROLES.BUILDER];
  const finalRole = allowedSelfRegisterRoles.includes(role) ? role : ROLES.CUSTOMER;

  const existing = await User.findOne({ $or: [{ email }, { mobile }] });
  if (existing) {
    return next(new AppError('An account with this email or mobile already exists.', 400));
  }

  const user = await User.create({
    name,
    email,
    mobile,
    password,
    role: finalRole,
    whatsappNumber,
    city,
    // Agents / builders / owners require admin verification before their listings go public
    isVerified: finalRole === ROLES.CUSTOMER,
  });

  await sendEmail({
    to: user.email,
    subject: 'Welcome to Real Estate Portal',
    html: `<p>Hi ${user.name}, thank you for registering as a ${finalRole}. ${
      finalRole !== ROLES.CUSTOMER ? 'Your profile is pending admin verification.' : ''
    }</p>`,
  });

  sendAuthResponse(user, 201, res);
});

// @desc Login with email/mobile + password
// @route POST /api/auth/login
exports.login = asyncHandler(async (req, res, next) => {
  const { identifier, password } = req.body; // identifier = email or mobile

  if (!identifier || !password) {
    return next(new AppError('Please provide email/mobile and password.', 400));
  }

  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase() }, { mobile: identifier }],
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Incorrect credentials.', 401));
  }
  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Contact support.', 403));
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(user, 200, res);
});

// @desc Request an OTP for mobile-based login
// @route POST /api/auth/otp/request
exports.requestOTP = asyncHandler(async (req, res, next) => {
  const { mobile } = req.body;
  const user = await User.findOne({ mobile });
  if (!user) return next(new AppError('No account found with this mobile number.', 404));

  const otp = user.generateOTP();
  await user.save({ validateBeforeSave: false });
  await sendOTP(mobile, otp);

  res.status(200).json({ success: true, message: 'OTP sent successfully.' });
});

// @desc Verify OTP and login
// @route POST /api/auth/otp/verify
exports.verifyOTP = asyncHandler(async (req, res, next) => {
  const { mobile, otp } = req.body;
  const user = await User.findOne({ mobile });

  if (!user || !user.otp || !user.otp.code) {
    return next(new AppError('OTP request not found. Please request a new OTP.', 400));
  }
  if (user.otp.code !== otp || user.otp.expiresAt < Date.now()) {
    return next(new AppError('Invalid or expired OTP.', 400));
  }

  user.otp = undefined;
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(user, 200, res);
});

// @desc Request a password reset link
// @route POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(new AppError('No account found with this email.', 404));

  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Password Reset Request (valid for 30 minutes)',
    html: `<p>Forgot your password? Click the link below to reset it:</p><p><a href="${resetURL}">${resetURL}</a></p><p>If you didn't request this, ignore this email.</p>`,
  });

  res.status(200).json({ success: true, message: 'Password reset link sent to email.' });
});

// @desc Reset password using token
// @route PATCH /api/auth/reset-password/:token
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) return next(new AppError('Token is invalid or has expired.', 400));

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendAuthResponse(user, 200, res);
});

// @desc Get currently logged-in user's profile
// @route GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc Log out (clears cookie)
// @route POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'loggedout', { expires: new Date(Date.now() + 1000), httpOnly: true });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});
