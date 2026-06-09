/* teachers.js */
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Teacher = require('../models/Teacher');
const User = require('../models/User');

router.use(protect);

router.get('/', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    const { department, search } = req.query;
    const filter = { isActive: true };
    if (department) filter.department = department;
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { employeeId: { $regex: search, $options: 'i' } }];
    const teachers = await Teacher.find(filter).populate('department', 'name code').populate('subjects', 'name code');
    res.json({ success: true, data: teachers });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const t = await Teacher.findById(req.params.id).populate('department','name code').populate('subjects','name code');
    if (!t) return res.status(404).json({ success: false, message: 'Teacher not found' });
    res.json({ success: true, data: t });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.post('/', authorize('super_admin','college_admin'), async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);
    const userAccount = await User.create({
      name: teacher.name, email: teacher.email,
      password: teacher.employeeId.toLowerCase(),
      role: 'teacher', department: teacher.department, employeeId: teacher.employeeId, teacherRef: teacher._id,
    });
    teacher.userId = userAccount._id;
    await teacher.save();
    res.status(201).json({ success: true, data: teacher, message: `Default password: ${teacher.employeeId.toLowerCase()}` });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.put('/:id', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    const t = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: t });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;