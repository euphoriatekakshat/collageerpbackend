const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized — please login' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found or deactivated' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// Role-based authorization
// Usage: authorize('super_admin', 'college_admin')
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized for this action.`
      });
    }
    next();
  };
};

// Shorthand role groups
exports.ROLES = {
  ALL_STAFF: ['super_admin', 'college_admin', 'hod', 'teacher', 'exam_controller', 'accounts_admin', 'librarian', 'hostel_warden', 'transport_admin', 'placement_officer'],
  ADMIN_ONLY: ['super_admin', 'college_admin'],
  ACADEMIC: ['super_admin', 'college_admin', 'hod', 'teacher', 'exam_controller'],
  FINANCE: ['super_admin', 'college_admin', 'accounts_admin'],
  ALL: ['super_admin', 'college_admin', 'hod', 'teacher', 'exam_controller', 'accounts_admin', 'librarian', 'hostel_warden', 'transport_admin', 'placement_officer', 'student', 'parent'],
};