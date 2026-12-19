const express = require('express');
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/users/:username', protect, getUserProfile);
router.put('/users/:username', protect, updateUserProfile);

module.exports = router;
