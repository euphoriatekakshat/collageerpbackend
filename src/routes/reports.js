const Student = require('../models/Student');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { Attendance, Marks, Fee } = require('../models/index');
const reportRouter = express.Router();
reportRouter.use(protect, authorize('super_admin','college_admin','hod','exam_controller','accounts_admin'));
reportRouter.get('/dashboard', async (req, res) => {
  try {
    const [totalStudents, totalTeachers, Teacher] = [
      await Student.countDocuments({ isActive: true }),
      await require('../models/Teacher').countDocuments({ isActive: true }),
      require('../models/Teacher'),
    ];
    const totalFeeCollected = await Fee.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$paidAmount' } } }]);
    const totalFeePending = await Fee.aggregate([{ $match: { status: { $in: ['pending','overdue'] } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    res.json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        feeCollected: totalFeeCollected[0]?.total || 0,
        feePending: totalFeePending[0]?.total || 0,
      }
    });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = reportRouter;