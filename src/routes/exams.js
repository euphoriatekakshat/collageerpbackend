const { Exam } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const examRouter = express.Router();
examRouter.use(protect);
examRouter.get('/', async (req, res) => {
  try {
    const { semester, department, type } = req.query;
    const filter = {};
    if (semester) filter.semester = Number(semester);
    if (department) filter.department = department;
    if (type) filter.type = type;
    const data = await Exam.find(filter).populate('subjects','name code').populate('department','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
examRouter.post('/', authorize('super_admin','college_admin','exam_controller'), async (req, res) => {
  try {
    const exam = await Exam.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: exam });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = examRouter;