const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');
const { isMailConfigured, sendEmail } = require('../config/mailer');
const { generateOtp, verifyOtp, clearOtp } = require('../utils/otpStore');
const { isValidEmail } = require('../validators');

const isOtpRequired = () => process.env.REQUIRE_OTP === 'true' || (process.env.REQUIRE_OTP !== 'false' && isMailConfigured());

const sanitizeUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  address: user.address || '',
  profilePic: user.profilePic || '',
});

const getAuthConfig = (_req, res) => {
  res.json({ otpRequired: isOtpRequired() });
};

const sendSignupOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!isMailConfigured()) {
      return res.status(503).json({ message: 'Email OTP service is not configured on this server.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const otp = generateOtp(normalizedEmail);
    await sendEmail({
      to: normalizedEmail,
      subject: 'MethaKadai - Signup Verification Code',
      html: `<h2>Your Signup OTP is: <strong>${otp}</strong></h2><p>This code expires in 10 minutes.</p>`,
    });

    return res.json({ message: 'Verification code sent to your email.' });
  } catch (err) {
    return next(err);
  }
};

const sendForgotOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!isMailConfigured()) {
      return res.status(503).json({ message: 'Email OTP service is not configured on this server.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (!existingUser) {
      return res.status(404).json({ message: 'No account found with this email.' });
    }

    const otp = generateOtp(normalizedEmail);
    await sendEmail({
      to: normalizedEmail,
      subject: 'MethaKadai - Password Reset Code',
      html: `<h2>Your Password Reset OTP is: <strong>${otp}</strong></h2><p>This code expires in 10 minutes. Do not share it.</p>`,
    });

    return res.json({ message: 'OTP sent to your email.' });
  } catch (err) {
    return next(err);
  }
};

const signup = async (req, res, next) => {
  try {
    const { username, email, password, otp } = req.body;

    if (!username || typeof username !== 'string' || username.trim().length < 2) {
      return res.status(400).json({ message: 'Username must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedUsername = username.trim();

    if (isOtpRequired()) {
      if (!otp || !verifyOtp(normalizedEmail, otp)) {
        return res.status(400).json({ message: 'Invalid or expired verification code.' });
      }
    }

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: trimmedUsername }],
    });
    if (existing) {
      const conflictField = existing.email === normalizedEmail ? 'email' : 'username';
      return res.status(409).json({ message: `An account with this ${conflictField} already exists.` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
    });

    clearOtp(normalizedEmail);
    const token = signToken(newUser);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(newUser),
      username: newUser.username,
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please provide a valid email and password.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);

    return res.json({
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    return next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, password, otp } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!otp || !verifyOtp(normalizedEmail, otp)) {
      return res.status(400).json({ message: 'Invalid or expired verification code.' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();
    clearOtp(normalizedEmail);

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
};

const getMe = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

module.exports = {
  getAuthConfig,
  sendSignupOtp,
  sendForgotOtp,
  signup,
  login,
  resetPassword,
  getMe,
  sanitizeUser,
  isOtpRequired,
};
