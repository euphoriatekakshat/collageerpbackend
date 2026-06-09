const { Fee } = require('../models/index');
const Student = require('../models/Student');

// @route GET /api/fees/student/:studentId
exports.getStudentFees = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const filter = { student: req.params.studentId };
    if (academicYear) filter.academicYear = academicYear;
    const fees = await Fee.find(filter).populate('collectedBy', 'name');
    const total = fees.reduce((a, f) => a + f.amount, 0);
    const paid = fees.reduce((a, f) => a + f.paidAmount, 0);
    res.json({ success: true, data: fees, summary: { total, paid, due: total - paid } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/fees/collect
exports.collectFee = async (req, res) => {
  try {
    const { student, academicYear, semester, feeType, amount, paymentMode, transactionId, remarks } = req.body;

    const receiptNo = `RCP-${Date.now()}`;
    const fee = await Fee.create({
      student,
      academicYear,
      semester,
      feeType,
      amount,
      paidAmount: amount,
      paidDate: new Date(),
      paymentMode,
      transactionId,
      receiptNo,
      status: 'paid',
      collectedBy: req.user._id,
      remarks,
      dueDate: new Date(),
    });

    res.status(201).json({
      success: true,
      data: fee,
      message: `Fee collected. Receipt: ${receiptNo}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/fees/generate-challan
// Generate fee challan for all students in a semester
exports.generateChallan = async (req, res) => {
  try {
    const { department, semester, academicYear, feeStructure } = req.body;
    // feeStructure: [{ feeType, amount, dueDate }]

    const filter = { isActive: true };
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);

    const students = await Student.find(filter);
    const created = [];

    for (const student of students) {
      for (const fee of feeStructure) {
        const existing = await Fee.findOne({ student: student._id, academicYear, feeType: fee.feeType, semester });
        if (!existing) {
          const f = await Fee.create({
            student: student._id,
            academicYear,
            semester,
            feeType: fee.feeType,
            amount: fee.amount,
            dueDate: new Date(fee.dueDate),
            status: 'pending',
          });
          created.push(f);
        }
      }
    }

    res.status(201).json({
      success: true,
      message: `Challans generated for ${students.length} students`,
      count: created.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/fees/report
exports.getFeeReport = async (req, res) => {
  try {
    const { academicYear, semester, feeType, status } = req.query;
    const filter = {};
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = Number(semester);
    if (feeType) filter.feeType = feeType;
    if (status) filter.status = status;

    const fees = await Fee.find(filter).populate('student', 'name rollNo department').populate('collectedBy', 'name');

    const totalAmount = fees.reduce((a, f) => a + f.amount, 0);
    const totalCollected = fees.reduce((a, f) => a + f.paidAmount, 0);

    res.json({
      success: true,
      data: fees,
      summary: {
        totalFees: fees.length,
        totalAmount,
        totalCollected,
        totalPending: totalAmount - totalCollected,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/fees/defaulters
exports.getFeeDefaulters = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const filter = { status: { $in: ['pending', 'overdue'] } };
    if (academicYear) filter.academicYear = academicYear;
    const fees = await Fee.find(filter).populate('student', 'name rollNo phone parentPhone department semester');
    res.json({ success: true, count: fees.length, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};