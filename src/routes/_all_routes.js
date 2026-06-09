// ======= timetable.js =======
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

// ======= notices.js =======
const { Notice } = require('../models/index');
const noticeRouter = express.Router();
noticeRouter.use(protect);
noticeRouter.get('/', async (req, res) => {
  try {
    const userRole = req.user.role;
    const notices = await Notice.find({
      isActive: true,
      $or: [{ targetRoles: { $in: [userRole] } }, { targetRoles: { $size: 0 } }],
    }).populate('postedBy','name role').sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: notices });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
noticeRouter.post('/', authorize('super_admin','college_admin','hod','teacher'), async (req, res) => {
  try {
    const notice = await Notice.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: notice });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
noticeRouter.delete('/:id', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    await Notice.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Notice removed' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ======= assignments.js =======
const { Assignment } = require('../models/index');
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

// ======= exams.js =======
const { Exam } = require('../models/index');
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

// ======= reports.js =======
const Student = require('../models/Student');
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

// ======= departments.js =======
const { Department, Subject } = require('../models/index');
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

// ======= leaves.js =======
const { Leave } = require('../models/index');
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

// ======= placements.js =======
const { Placement } = require('../models/index');
const placementRouter = express.Router();
placementRouter.use(protect);
placementRouter.get('/', async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    const data = await Placement.find(filter).populate('eligibleDepartments','name').populate('postedBy','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
placementRouter.post('/', authorize('super_admin','college_admin','placement_officer'), async (req, res) => {
  try {
    const p = await Placement.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: p });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
placementRouter.post('/:id/apply', authorize('student'), async (req, res) => {
  try {
    const p = await Placement.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Not found' });
    if (!p.appliedStudents.includes(req.user.studentRef)) {
      p.appliedStudents.push(req.user.studentRef);
      await p.save();
    }
    res.json({ success: true, message: 'Applied successfully' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ======= users.js =======
const User = require('../models/User');
const userRouter = express.Router();
userRouter.use(protect, authorize('super_admin','college_admin'));
userRouter.get('/', async (req, res) => {
  try {
    const { role, isActive } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    const data = await User.find(filter).populate('department','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.put('/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.put('/:id/reset-password', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('+password');
    user.password = req.body.newPassword || 'password123';
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = {
  timetableRouter,
  noticeRouter,
  assignRouter,
  examRouter,
  reportRouter,
  deptRouter,
  leaveRouter,
  placementRouter,
  userRouter,
};