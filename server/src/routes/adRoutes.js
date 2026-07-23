const express = require('express');
const { protect } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { uploadPropertyImages } = require('../middleware/upload');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/adController');

const router = express.Router();

router.get('/', ctrl.getActiveAds);
router.patch('/:id/click', ctrl.trackClick);

router.use(protect, restrictTo(ROLES.SUPER_ADMIN));
router.get('/admin/all', ctrl.getAllAds);
router.post('/', uploadPropertyImages.single('image'), ctrl.createAd);
router.put('/:id', ctrl.updateAd);
router.delete('/:id', ctrl.deleteAd);

module.exports = router;
