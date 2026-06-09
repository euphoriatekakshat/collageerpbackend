// attendance.js
const express = require('express');
const r = express.Router();
const c = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');
r.use(protect);
r.post('/mark', authorize('teacher','hod','super_admin','college_admin'), c.markAttendance);
r.get('/student/:studentId', c.getStudentAttendance);
r.get('/class', authorize('teacher','hod','super_admin','college_admin'), c.getClassAttendance);
r.get('/report', authorize('super_admin','college_admin','hod'), c.getAttendanceReport);
module.exports = r;