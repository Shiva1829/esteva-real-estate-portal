const express = require('express');
const { protect } = require('../middleware/auth');
const restrictTo = require('../middleware/role');
const { uploadAvatar } = require('../middleware/upload');
const { ROLES } = require('../config/constants');
const ctrl = require('../controllers/userController');

const router = express.Router();

// Public
router.get('/agents', ctrl.getPublicAgents);
router.get('/builders', ctrl.getPublicBuilders);

// Logged-in user self-service
router.use(protect);
router.put('/me/profile', uploadAvatar.single('profilePhoto'), ctrl.updateMyProfile);
router.patch('/me/password', ctrl.changeMyPassword);

// Admin only
router.use(restrictTo(ROLES.SUPER_ADMIN));
router.route('/').get(ctrl.getUsers).post(ctrl.createUser);
router.route('/:id').get(ctrl.getUser).put(ctrl.updateUser).delete(ctrl.deleteUser);
router.patch('/:id/activation', ctrl.toggleActivation);
router.patch('/:id/verify', ctrl.verifyUser);

module.exports = router;
