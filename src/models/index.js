const mongoose = require('mongoose');

// ============ DEPARTMENT ============
const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  description: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Department = mongoose.model('Department', departmentSchema);

// ============ SUBJECT ============
const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester: { type: Number, required: true },
  credits: { type: Number, default: 3 },
  type: { type: String, enum: ['theory', 'lab', 'elective', 'project'], default: 'theory' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  maxInternal: { type: Number, default: 30 },
  maxExternal: { type: Number, default: 70 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Subject = mongoose.model('Subject', subjectSchema);

// ============ ATTENDANCE ============
const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'holiday'], required: true },
  semester: { type: Number },
  section: { type: String },
  academicYear: { type: String },
}, { timestamps: true });

attendanceSchema.index({ student: 1, subject: 1, date: 1 }, { unique: true });
const Attendance = mongoose.model('Attendance', attendanceSchema);

// ============ MARKS ============
const marksSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  semester: { type: Number, required: true },
  academicYear: { type: String },
  examType: {
    type: String,
    enum: ['internal1', 'internal2', 'practical', 'assignment', 'external', 'project'],
    required: true
  },
  marksObtained: { type: Number, required: true, min: 0 },
  maxMarks: { type: Number, required: true },
  grade: { type: String },
  gradePoint: { type: Number },
  remarks: { type: String },
}, { timestamps: true });

const Marks = mongoose.model('Marks', marksSchema);

// ============ FEE ============
const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  academicYear: { type: String, required: true },
  semester: { type: Number },
  feeType: {
    type: String,
    enum: ['tuition', 'exam', 'library', 'development', 'hostel', 'transport', 'lab', 'sports', 'other'],
    required: true
  },
  amount: { type: Number, required: true },
  dueDate: { type: Date },
  paidAmount: { type: Number, default: 0 },
  paidDate: { type: Date },
  paymentMode: { type: String, enum: ['cash', 'upi', 'netbanking', 'dd', 'cheque'] },
  transactionId: { type: String },
  receiptNo: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['pending', 'partial', 'paid', 'overdue'], default: 'pending' },
  collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: { type: String },
}, { timestamps: true });

const Fee = mongoose.model('Fee', feeSchema);

// ============ TIMETABLE ============
const timetableSchema = new mongoose.Schema({
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester: { type: Number, required: true },
  section: { type: String },
  academicYear: { type: String },
  day: { type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], required: true },
  periods: [{
    periodNo: Number,
    startTime: String,
    endTime: String,
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    room: String,
    type: { type: String, enum: ['theory', 'lab', 'break', 'free'], default: 'theory' },
  }],
}, { timestamps: true });

const Timetable = mongoose.model('Timetable', timetableSchema);

// ============ NOTICE ============
const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['general', 'exam', 'fee', 'holiday', 'event', 'placement', 'urgent'], default: 'general' },
  targetRoles: [{ type: String }], // which roles can see this notice
  targetDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date },
  attachment: { type: String },
}, { timestamps: true });

const Notice = mongoose.model('Notice', noticeSchema);

// ============ ASSIGNMENT ============
const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  semester: { type: Number },
  section: { type: String },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  dueDate: { type: Date, required: true },
  maxMarks: { type: Number, default: 10 },
  attachments: [{ type: String }],
  submissions: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    submittedAt: Date,
    fileUrl: String,
    marksAwarded: Number,
    feedback: String,
    status: { type: String, enum: ['submitted', 'late', 'reviewed'], default: 'submitted' },
  }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);

// ============ EXAM ============
const examSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['internal', 'external', 'practical', 'project', 'quiz'], required: true },
  semester: { type: Number },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  startDate: { type: Date },
  endDate: { type: Date },
  schedule: [{
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    date: Date,
    startTime: String,
    endTime: String,
    room: String,
    maxMarks: Number,
  }],
  academicYear: { type: String },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Exam = mongoose.model('Exam', examSchema);

// ============ LEAVE ============
const leaveSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicantType: { type: String, enum: ['student', 'teacher'], required: true },
  leaveType: { type: String, enum: ['medical', 'personal', 'emergency', 'festival', 'other'], required: true },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  remarks: { type: String },
  attachment: { type: String },
}, { timestamps: true });

const Leave = mongoose.model('Leave', leaveSchema);

// ============ PLACEMENT ============
const placementSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  type: { type: String, enum: ['placement', 'internship'], required: true },
  role: { type: String, required: true },
  package: { type: Number }, // in LPA
  stipend: { type: Number }, // for internships (monthly)
  eligibleDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
  eligibleSemesters: [Number],
  minCGPA: { type: Number, default: 6.0 },
  description: { type: String },
  driveDate: { type: Date },
  lastApplyDate: { type: Date },
  location: { type: String },
  type_job: { type: String }, // on-site, remote, hybrid
  status: { type: String, enum: ['upcoming', 'open', 'closed', 'completed'], default: 'upcoming' },
  appliedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  selectedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Placement = mongoose.model('Placement', placementSchema);

module.exports = { Department, Subject, Attendance, Marks, Fee, Timetable, Notice, Assignment, Exam, Leave, Placement };