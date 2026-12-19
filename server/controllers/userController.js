const User = require('../models/User');
const { signToken } = require('../middleware/auth');
const { sanitizeUser } = require('./authController');
const { isValidPhone } = require('../validators');

const getUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    if (req.user.username !== username && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only view your own profile.' });
    }

    const user = await User.findOne({ username }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json(sanitizeUser(user));
  } catch (err) {
    return next(err);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    if (req.user.username !== username && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only update your own profile.' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Only allow safe profile fields to be updated (prevent role/password escalation)
    if (req.body.username !== undefined && req.body.username.trim() !== user.username) {
      if (user.role === 'admin') {
        return res.status(400).json({ message: 'Admin username cannot be changed.' });
      }
      const nextUsername = req.body.username.trim();
      if (nextUsername.length < 2 || nextUsername.length > 40) {
        return res.status(400).json({ message: 'Username must be between 2 and 40 characters.' });
      }
      const exists = await User.findOne({ username: nextUsername });
      if (exists) {
        return res.status(409).json({ message: 'That username is already taken.' });
      }
      user.username = nextUsername;
    }

    if (req.body.phone !== undefined) {
      const phone = String(req.body.phone).trim();
      if (phone && !isValidPhone(phone)) {
        return res.status(400).json({ message: 'Please enter a valid phone number.' });
      }
      user.phone = phone;
    }

    if (req.body.address !== undefined) {
      user.address = String(req.body.address).trim();
    }

    if (req.body.profilePic !== undefined) {
      user.profilePic = String(req.body.profilePic);
    }

    await user.save();
    const token = signToken(user);

    return res.json({
      ...sanitizeUser(user),
      token,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};
