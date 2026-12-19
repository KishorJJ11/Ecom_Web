const express = require('express');
const {
  getAuthConfig,
  sendSignupOtp,
  sendForgotOtp,
  signup,
  login,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/auth/config', getAuthConfig);
router.get('/auth/me', protect, getMe);
router.post('/send-otp', sendSignupOtp);
router.post('/forget-otp', sendForgotOtp);
router.post('/signup', signup);
router.post('/login', login);
router.post('/reset-password', resetPassword);

module.exports = router;
