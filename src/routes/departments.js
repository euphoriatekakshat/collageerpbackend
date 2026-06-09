const { Department, Subject } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const deptRouter = express.Router();
deptRouter.use(protect);
deptRouter.get('/', async (req, res) => {
  try {
    const data = await Department.find({ isActive: true }).populate('hod','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
deptRouter.post('/', authorize('super_admin','college_admin'), async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json({ success: true, data: dept });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
deptRouter.get('/subjects', async (req, res) => {
  try {
    const { department, semester } = req.query;
    const filter = { isActive: true };
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);
    const data = await Subject.find(filter).populate('teacher','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
deptRouter.post('/subjects', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    const subj = await Subject.create(req.body);
    res.status(201).json({ success: true, data: subj });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = deptRouter;