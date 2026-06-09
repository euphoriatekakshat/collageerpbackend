const { Assignment } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const assignRouter = express.Router();
assignRouter.use(protect);
assignRouter.get('/', async (req, res) => {
  try {
    const { subject, semester, section, department } = req.query;
    const filter = { isActive: true };
    if (subject) filter.subject = subject;
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section;
    if (department) filter.department = department;
    const data = await Assignment.find(filter).populate('subject','name code').populate('teacher','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
assignRouter.post('/', authorize('teacher','hod','super_admin','college_admin'), async (req, res) => {
  try {
    const a = await Assignment.create({ ...req.body, teacher: req.user.teacherRef });
    res.status(201).json({ success: true, data: a });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
assignRouter.post('/:id/submit', authorize('student'), async (req, res) => {
  try {
    const a = await Assignment.findById(req.params.id);
    if (!a) return res.status(404).json({ success: false, message: 'Assignment not found' });
    a.submissions.push({ student: req.user.studentRef, submittedAt: new Date(), fileUrl: req.body.fileUrl });
    await a.save();
    res.json({ success: true, message: 'Assignment submitted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = assignRouter;