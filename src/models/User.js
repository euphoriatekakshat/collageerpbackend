const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },

  // Role — this is the core of the ERP
  role: {
    type: String,
    enum: [
      'super_admin',      // Full system control (Skiller/IT team)
      'college_admin',    // Principal or college admin
      'hod',              // Head of Department
      'teacher',          // Faculty / Teaching staff
      'exam_controller',  // Manages exams, hall tickets, results
      'accounts_admin',   // Fee collection, receipts, finance
      'librarian',        // Library management
      'hostel_warden',    // Hostel management
      'transport_admin',  // Bus, route, driver management
      'placement_officer',// Placement drives, internships
      'student',          // Student access
      'parent',           // Parent/guardian access
    ],
    required: true,
  },

  phone: { type: String, trim: true },
  avatar: { type: String },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  dateOfBirth: { type: Date },
  address: { type: String },

  // References
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  employeeId: { type: String },        // For staff
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }, // For parent
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }, // Link to teacher profile

  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  passwordChangedAt: { type: Date },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Don't return password
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);