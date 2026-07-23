const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/leadController');

const router = express.Router();

router.post('/', optionalAuth, ctrl.createLead);
router.use(protect);
router.get('/my-leads', ctrl.getMyLeads);
router.patch('/:id', ctrl.updateLead);
router.get('/', restrictTo(ROLES.SUPER_ADMIN), ctrl.getAllLeads);

module.exports = router;
