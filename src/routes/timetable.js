const express = require('express');

const { protect, authorize } = require('../middleware/auth');
const { Timetable } = require('../models/index');

const timetableRouter = express.Router();
timetableRouter.use(protect);
timetableRouter.get('/', async (req, res) => {
  try {
    const { department, semester, section, day } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section;
    if (day) filter.day = day;
    const data = await Timetable.find(filter)
      .populate('department','name')
      .populate('periods.subject','name code')
      .populate('periods.teacher','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
timetableRouter.post('/', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    const tt = await Timetable.create(req.body);
    res.status(201).json({ success: true, data: tt });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
timetableRouter.put('/:id', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    const tt = await Timetable.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: tt });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = timetableRouter;