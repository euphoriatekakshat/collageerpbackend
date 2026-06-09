const { Leave } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const leaveRouter = express.Router();
leaveRouter.use(protect);
leaveRouter.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (['student','teacher','parent'].includes(req.user.role)) {
      filter.applicant = req.user._id;
    }
    if (status) filter.status = status;
    const data = await Leave.find(filter).populate('applicant','name email role').populate('approvedBy','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
leaveRouter.post('/', async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, applicant: req.user._id, applicantType: req.user.role === 'student' ? 'student' : 'teacher' });
    res.status(201).json({ success: true, data: leave });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
leaveRouter.put('/:id/approve', authorize('super_admin','college_admin','hod','teacher'), async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(req.params.id, { status: req.body.status, approvedBy: req.user._id, approvedAt: new Date(), remarks: req.body.remarks }, { new: true });
    res.json({ success: true, data: leave });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = leaveRouter;