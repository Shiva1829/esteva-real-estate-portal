const express = require('express');
const { protect } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/packageController');

const router = express.Router();

router.get('/', ctrl.getPackages);
router.use(protect);
router.post('/:id/subscribe', ctrl.subscribeToPackage);

router.use(restrictTo(ROLES.SUPER_ADMIN));
router.get('/admin', ctrl.getAllPackagesAdmin);
router.post('/', ctrl.createPackage);
router.put('/:id', ctrl.updatePackage);
router.delete('/:id', ctrl.deletePackage);

module.exports = router;
