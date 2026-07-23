const express = require('express');
const { protect } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/cmsController');

const router = express.Router();

router.get('/pages/:slug', ctrl.getPage);
router.get('/blog', ctrl.getBlogPosts);
router.get('/blog/:slug', ctrl.getBlogPost);
router.get('/faq', ctrl.getFaqs);

router.use(protect, restrictTo(ROLES.SUPER_ADMIN));
router.put('/pages/:slug', ctrl.upsertPage);
router.post('/blog', ctrl.createBlogPost);
router.put('/blog/:id', ctrl.updateBlogPost);
router.delete('/blog/:id', ctrl.deleteBlogPost);
router.post('/faq', ctrl.createFaq);
router.put('/faq/:id', ctrl.updateFaq);
router.delete('/faq/:id', ctrl.deleteFaq);

module.exports = router;
