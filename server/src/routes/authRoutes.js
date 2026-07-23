const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const auth = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10 digit mobile number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  auth.register
);

router.post('/login', auth.login);
router.post('/otp/request', auth.requestOTP);
router.post('/otp/verify', auth.verifyOTP);
router.post('/forgot-password', auth.forgotPassword);
router.patch('/reset-password/:token', [body('password').isLength({ min: 6 })], validate, auth.resetPassword);
router.get('/me', protect, auth.getMe);
router.post('/logout', auth.logout);

module.exports = router;
