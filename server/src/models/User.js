const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { ROLES } = require('../config/constants');

const agentProfileSchema = new mongoose.Schema(
  {
    agencyName: String,
    logo: String,
    experienceYears: Number,
    reraNumber: String,
    serviceLocations: [String],
    officeAddress: String,
  },
  { _id: false }
);

const builderProfileSchema = new mongoose.Schema(
  {
    companyName: String,
    logo: String,
    establishedYear: Number,
    aboutCompany: String,
    website: String,
    completedProjects: { type: Number, default: 0 },
    ongoingProjects: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10 digit mobile number'],
    },
    whatsappNumber: { type: String, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
    },
    profilePhoto: { type: String, default: '' },
    address: String,
    city: String,
    idVerificationDocument: String,

    isVerified: { type: Boolean, default: false }, // admin verified owner/agent/builder
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },

    agentProfile: agentProfileSchema,
    builderProfile: builderProfileSchema,

    activeSubscription: {
      package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
      startDate: Date,
      endDate: Date,
      listingsUsed: { type: Number, default: 0 },
      featuredUsed: { type: Number, default: 0 },
    },

    otp: { code: String, expiresAt: Date },
    passwordResetToken: String,
    passwordResetExpires: Date,

    lastLoginAt: Date,
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ city: 1 });
userSchema.index({ name: 'text', email: 'text' });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  this.password = await bcrypt.hash(this.password, rounds);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.generatePasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  return resetToken;
};

userSchema.methods.generateOTP = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = { code: otp, expiresAt: Date.now() + 10 * 60 * 1000 };
  return otp;
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
