const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { uploadPropertyMedia } = require('../middleware/upload');
const { checkListingLimit } = require('../middleware/checkSubscriptionLimit');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/propertyController');

const router = express.Router();
const multiUpload = uploadPropertyMedia.fields([
  { name: 'images', maxCount: 15 },
  { name: 'videos', maxCount: 3 },
  { name: 'brochure', maxCount: 1 },
]);

// Public
router.get('/', ctrl.getProperties);
router.get('/home/sections', ctrl.getHomeSections);
router.get('/:slug', ctrl.getPropertyBySlug);

// Authenticated
router.use(protect);
router.get('/id/:id', optionalAuth, ctrl.getPropertyById);
router.get('/user/my-listings', ctrl.getMyProperties);

router.post(
  '/',
  restrictTo(ROLES.OWNER, ROLES.AGENT, ROLES.BUILDER, ROLES.SUPER_ADMIN),
  checkListingLimit,
  multiUpload,
  ctrl.createProperty
);
router.put(
  '/:id',
  restrictTo(ROLES.OWNER, ROLES.AGENT, ROLES.BUILDER, ROLES.SUPER_ADMIN),
  multiUpload,
  ctrl.updateProperty
);
router.delete('/:id', restrictTo(ROLES.OWNER, ROLES.AGENT, ROLES.BUILDER, ROLES.SUPER_ADMIN), ctrl.deleteProperty);
router.patch('/:id/status', restrictTo(ROLES.OWNER, ROLES.AGENT, ROLES.BUILDER, ROLES.SUPER_ADMIN), ctrl.markStatus);

// Admin only
router.get('/admin/pending', restrictTo(ROLES.SUPER_ADMIN), ctrl.getPendingProperties);
router.patch('/admin/:id/review', restrictTo(ROLES.SUPER_ADMIN), ctrl.reviewProperty);
router.patch('/admin/:id/flags', restrictTo(ROLES.SUPER_ADMIN), ctrl.updatePropertyFlags);

module.exports = router;