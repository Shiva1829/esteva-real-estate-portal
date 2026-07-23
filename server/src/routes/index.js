const express = require('express');

const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/properties', require('./propertyRoutes'));
router.use('/leads', require('./leadRoutes'));
router.use('/wishlist', require('./wishlistRoutes'));
router.use('/packages', require('./packageRoutes'));
router.use('/reviews', require('./reviewRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/cms', require('./cmsRoutes'));
router.use('/ads', require('./adRoutes'));
router.use('/notifications', require('./notificationRoutes'));

module.exports = router;
