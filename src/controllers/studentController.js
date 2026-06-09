const Student = require('../models/Student');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @route GET /api/students
exports.getAllStudents = async (req, res) => {
  try {
    const { department, semester, section, status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .populate('department', 'name code')
      .sort({ rollNo: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: students.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: students,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/students/:id
exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('department', 'name code');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/students
exports.createStudent = async (req, res) => {
  try {
    const { email, rollNo } = req.body;
    const existing = await Student.findOne({ $or: [{ email }, { rollNo }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Student with this email or roll number already exists' });
    }
    const student = await Student.create(req.body);

    // Auto-create user account for student
    const password = rollNo.toLowerCase();
    const userAccount = await User.create({
      name: student.name,
      email: student.email,
      password,
      role: 'student',
      department: student.department,
      studentRef: student._id,
    });
    student.userId = userAccount._id;
    await student.save();

    res.status(201).json({
      success: true,
      data: student,
      message: `Student created. Default password: ${password}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/students/:id
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('department', 'name code');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route DELETE /api/students/:id
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, { isActive: false, status: 'dropped' }, { new: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (student.userId) {
      await User.findByIdAndUpdate(student.userId, { isActive: false });
    }
    res.json({ success: true, message: 'Student deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/students/stats
exports.getStudentStats = async (req, res) => {
  try {
    const total = await Student.countDocuments({ isActive: true });
    const bySemester = await Student.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$semester', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const byDept = await Student.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { department: '$dept.name', count: 1 } }
    ]);
    res.json({ success: true, data: { total, bySemester, byDept } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};