const { Attendance } = require('../models/index');
const Student = require('../models/Student');

// @route POST /api/attendance/mark
// Teacher marks attendance for a class
exports.markAttendance = async (req, res) => {
  try {
    const { subject, date, semester, section, department, academicYear, records } = req.body;
    // records = [{ student, status }]

    const teacher = req.user.teacherRef || req.user._id;
    const attendanceDate = new Date(date);

    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.student, subject, date: attendanceDate },
        update: {
          $set: {
            student: r.student,
            subject,
            teacher,
            date: attendanceDate,
            status: r.status,
            semester,
            section,
            academicYear,
          }
        },
        upsert: true,
      }
    }));

    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `Attendance marked for ${records.length} students`, date });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/attendance/student/:studentId
// Get attendance summary for a student
exports.getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { semester, academicYear } = req.query;

    const filter = { student: studentId };
    if (semester) filter.semester = Number(semester);
    if (academicYear) filter.academicYear = academicYear;

    const records = await Attendance.find(filter).populate('subject', 'name code');

    // Group by subject
    const summary = {};
    records.forEach((r) => {
      const subKey = r.subject?._id?.toString();
      if (!subKey) return;
      if (!summary[subKey]) {
        summary[subKey] = {
          subject: r.subject,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          percentage: 0,
        };
      }
      summary[subKey].total++;
      if (r.status === 'present') summary[subKey].present++;
      else if (r.status === 'absent') summary[subKey].absent++;
      else if (r.status === 'late') summary[subKey].late++;
    });

    Object.values(summary).forEach((s) => {
      s.percentage = s.total > 0 ? Math.round(((s.present + s.late * 0.5) / s.total) * 100) : 0;
    });

    const overall = Object.values(summary);
    const avgPct = overall.length > 0
      ? Math.round(overall.reduce((a, s) => a + s.percentage, 0) / overall.length)
      : 0;

    res.json({
      success: true,
      data: {
        subjects: Object.values(summary),
        overall: avgPct,
        totalClasses: records.length,
        totalPresent: records.filter((r) => r.status === 'present').length,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/attendance/class
// Get attendance for a class on a date
exports.getClassAttendance = async (req, res) => {
  try {
    const { subject, date, semester, section } = req.query;
    const filter = { subject };
    if (date) filter.date = new Date(date);
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section;

    const records = await Attendance.find(filter).populate('student', 'name rollNo');
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/attendance/report
// Attendance report (for HOD/Admin)
exports.getAttendanceReport = async (req, res) => {
  try {
    const { department, semester, section, fromDate, toDate, academicYear } = req.query;

    const studentFilter = { isActive: true };
    if (department) studentFilter.department = department;
    if (semester) studentFilter.semester = Number(semester);
    if (section) studentFilter.section = section;

    const students = await Student.find(studentFilter).select('name rollNo semester section');

    const attFilter = {};
    if (fromDate && toDate) attFilter.date = { $gte: new Date(fromDate), $lte: new Date(toDate) };
    if (academicYear) attFilter.academicYear = academicYear;

    const report = await Promise.all(students.map(async (s) => {
      const att = await Attendance.find({ ...attFilter, student: s._id });
      const total = att.length;
      const present = att.filter((a) => a.status === 'present').length;
      const pct = total > 0 ? Math.round((present / total) * 100) : 0;
      return { student: s, totalClasses: total, present, absent: total - present, percentage: pct };
    }));

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};