const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AppError = require('../utils/AppError');

const makeStorage = (subfolder) => {
  const dir = path.join(__dirname, '..', 'uploads', subfolder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    },
  });
};

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) return cb(null, true);
  cb(new AppError('Only image files are allowed', 400), false);
};

const docFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/'];
  if (allowed.some((type) => file.mimetype.startsWith(type))) return cb(null, true);
  cb(new AppError('Only PDF or image files are allowed', 400), false);
};

const videoFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/')) return cb(null, true);
  cb(new AppError('Only video files are allowed', 400), false);
};

const uploadPropertyImages = multer({
  storage: makeStorage('properties'),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 15 },
});

const uploadAvatar = multer({
  storage: makeStorage('avatars'),
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

const uploadBrochure = multer({
  storage: makeStorage('brochures'),
  fileFilter: docFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadPropertyVideo = multer({
  storage: makeStorage('properties'),
  fileFilter: videoFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
});

// Combined uploader used by the property create/update routes so a single
// multipart request can carry images, videos, and a brochure together —
// dispatches the right filter AND the right storage folder per field name,
// so a brochure actually lands in /uploads/brochures (not /uploads/properties).
const combinedPropertyFilter = (req, file, cb) => {
  if (file.fieldname === 'images') return imageFilter(req, file, cb);
  if (file.fieldname === 'videos') return videoFilter(req, file, cb);
  if (file.fieldname === 'brochure') return docFilter(req, file, cb);
  cb(new AppError('Unexpected file field.', 400), false);
};

const propertyMediaStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subfolder = file.fieldname === 'brochure' ? 'brochures' : 'properties';
    const dir = path.join(__dirname, '..', 'uploads', subfolder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const uploadPropertyMedia = multer({
  storage: propertyMediaStorage,
  fileFilter: combinedPropertyFilter,
  limits: { fileSize: 50 * 1024 * 1024, files: 20 },
});

module.exports = {
  uploadPropertyImages,
  uploadAvatar,
  uploadBrochure,
  uploadPropertyVideo,
  uploadPropertyMedia,
};