const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const r = express.Router();
const { Marks } = require('../models/index');

r.use(protect);

// Enter marks (teacher)
r.post('/', authorize('teacher','hod','exam_controller','super_admin','college_admin'), async (req, res) => {
  try {
    const { student, subject, semester, academicYear, examType, marksObtained, maxMarks, remarks } = req.body;
    const existing = await Marks.findOne({ student, subject, semester, examType, academicYear });
    if (existing) {
      existing.marksObtained = marksObtained;
      existing.maxMarks = maxMarks;
      existing.remarks = remarks;
      await existing.save();
      return res.json({ success: true, data: existing, message: 'Marks updated' });
    }
    const marks = await Marks.create({ student, subject, teacher: req.user.teacherRef, semester, academicYear, examType, marksObtained, maxMarks, remarks });
    res.status(201).json({ success: true, data: marks });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Bulk enter marks
r.post('/bulk', authorize('teacher','hod','exam_controller','super_admin'), async (req, res) => {
  try {
    const { subject, semester, academicYear, examType, maxMarks, records } = req.body;
    const ops = records.map((rec) => ({
      updateOne: {
        filter: { student: rec.student, subject, semester, examType, academicYear },
        update: { $set: { student: rec.student, subject, teacher: req.user.teacherRef, semester, academicYear, examType, marksObtained: rec.marks, maxMarks, remarks: rec.remarks } },
        upsert: true,
      }
    }));
    await Marks.bulkWrite(ops);
    res.json({ success: true, message: `Marks saved for ${records.length} students` });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Get student marks / result
r.get('/student/:studentId', async (req, res) => {
  try {
    const { semester, academicYear } = req.query;
    const filter = { student: req.params.studentId };
    if (semester) filter.semester = Number(semester);
    if (academicYear) filter.academicYear = academicYear;
    const marks = await Marks.find(filter).populate('subject', 'name code credits maxInternal maxExternal');
    res.json({ success: true, data: marks });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = r;