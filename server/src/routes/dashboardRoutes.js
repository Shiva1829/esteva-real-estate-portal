const express = require('express');
const { protect } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/dashboardController');

const router = express.Router();
router.use(protect);

router.get('/me', ctrl.getMyDashboard);
router.get('/admin', restrictTo(ROLES.SUPER_ADMIN), ctrl.getAdminDashboard);
router.get('/reports/export', restrictTo(ROLES.SUPER_ADMIN), ctrl.exportReport);

module.exports = router;
