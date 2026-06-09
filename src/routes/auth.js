// ============ auth.js ============
const express = require('express');
const router = express.Router();
const { login, register, getMe, changePassword, updateProfile } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', protect, authorize('super_admin', 'college_admin'), register);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);
router.put('/profile', protect, updateProfile);

module.exports = router;